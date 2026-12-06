// RIF STUDIO 스토어: 주문 단계별 자동 메일
// - DB 트리거가 store_mail_queue 에 한 줄을 넣고(주문 접수 · 착수금 요청 · 착수금 확인 · 납품/발송 · 결제 완료(창작자 크레딧 포함) · 취소 · 착수금 재안내),
//   pg_net 으로 이 함수를 { id } 와 함께 불러요. 함수는 큐에 있고 아직 안 보낸 것만 한 번 보내요.
// - 손님 메일은 이메일을 적은 주문만 보내요. 대표 알림(remind_staff)은 이메일이 없어도 회사 주소로 보내요.
// - 전액 선결제 주문(런칭 프로모션 등: 요청한 선결제 금액 = 총 금액)은 "착수금 · 잔금" 문구 대신 전용 문구로 보내요.
//   착수금 비율도 50% 고정이 아니라 실제 요청한 비율로 적어요.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const FROM = "RIF STUDIO Store <store@rif-studio.com>";
const REPLY_TO = "store@rif-studio.com";
const STORE = "https://rif-studio.com/store/";
const STAFF = "rif@rif-studio.com";
const TERMS = "https://rif-studio.com/terms/";
const AC = "#6b4fbb", SOFT = "#f3f0fa", LINE = "#d9d2ee", MUT = "#7a7783";
const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const won = (n: number) => "₩" + Number(n || 0).toLocaleString("ko-KR");

type L = "ko" | "ja" | "en";
type Txt = {
  subj: string; hi: (n: string) => string; lead: string; body?: string; rows?: [string, number][]; pay?: boolean; terms?: boolean; cancel?: boolean;
};
const C = {
  ko: { no: "주문번호", items: "주문 상품", ship: "배송비", total: "총 금액", deposit: "착수금 (50%)", paid: "결제 완료 금액", due: "이번 결제 금액", balance: "잔금",
    payT: "결제 방법", bankNone: "입금 계좌는 담당자가 별도로 안내해 드립니다.", pp: "해외 고객은 주문 조회 화면에서 PayPal로 결제하실 수 있습니다.", look: "주문 조회하기", lookNote: "주문 조회에서 주문자 이름과 이메일을 입력하시면 진행 상황을 언제든 확인하실 수 있습니다.",
    cancelBtn: "주문 취소", credT: "창작자 크레딧", credN: "영상 설명란 · 게시물 등에 아래 크레딧을 그대로 복사해 표기해 주시기 바랍니다.", terms: "이용 안내 · 취소 · 환불 규정", q: "문의 사항은 이 메일에 회신해 주시기 바랍니다.", bye: "감사합니다.\nRIF STUDIO 드림" },
  ja: { no: "注文番号", items: "ご注文商品", ship: "送料", total: "合計金額", deposit: "着手金（50%）", paid: "お支払い済み金額", due: "今回のお支払い金額", balance: "残金",
    payT: "お支払い方法", bankNone: "お振込先は担当者より別途ご案内いたします。", pp: "海外のお客様は、注文照会画面からPayPalにてお支払いいただけます。", look: "注文照会を開く", lookNote: "注文照会にてご注文者のお名前とメールアドレスをご入力いただくと、進行状況をいつでもご確認いただけます。",
    cancelBtn: "ご注文をキャンセル", credT: "クリエイタークレジット", credN: "動画の概要欄・投稿などに、以下のクレジットをそのままコピーしてご記載ください。", terms: "ご利用案内・キャンセル・返金規定", q: "ご不明な点は、本メールにご返信ください。", bye: "今後ともよろしくお願い申し上げます。\nRIF STUDIO" },
  en: { no: "Order number", items: "Items", ship: "Shipping", total: "Total", deposit: "Deposit (50%)", paid: "Paid to date", due: "Amount due now", balance: "Balance",
    payT: "How to pay", bankNone: "Our bank details will be provided separately by our team.", pp: "Customers outside Korea can pay by PayPal from the Order lookup page.", look: "Open Order lookup", lookNote: "You can check the status of your order at any time under Order lookup using your name and email.",
    cancelBtn: "Cancel order", credT: "Creator credits", credN: "Please copy the credits below as they are into your video description or post.", terms: "Terms, Cancellations & Refunds", q: "If you have any questions, please reply to this email.", bye: "Kind regards,\nRIF STUDIO" },
};

// deno-lint-ignore no-explicit-any
function content(kind: string, L: L, o: any, custom: boolean, promo = false): Txt | null {
  const total = Number(o.total) || 0, dep = Number(o.deposit) || 0, paid = Number(o.paid_amount) || 0, bal = Math.max(0, total - paid);
  const c = C[L];
  // 착수금 줄의 비율은 실제 요청한 금액으로 계산해요 (50%가 아닌 금액을 요청해도 맞게 보이게)
  const depL = total > 0 && dep > 0 ? c.deposit.replace("50", String(Math.round(dep / total * 100))) : c.deposit;
  // 전액 선결제 주문: 요청한 선결제 금액이 총 금액과 같은 주문 (런칭 프로모션 등). 잔금이 없어요.
  const full = total > 0 && dep >= total;
  const T: Record<L, Record<string, Txt>> = {
    ko: {
      order: { subj: "주문이 접수되었습니다", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "주문해 주셔서 감사합니다. 아래 주문이 정상적으로 접수되었습니다.",
        body: custom ? "담당자가 곧 연락드려 상담을 진행합니다. 최종 금액과 일정이 확정되면 착수금(50%) 결제를 안내해 드리며, 결제가 확인되는 대로 제작을 시작합니다." : "상품을 발송한 후 결제를 안내해 드립니다.", rows: [[c.total, total]], terms: custom },
      deposit: { subj: "착수금 결제 안내", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "상담해 주셔서 감사합니다. 최종 금액이 아래와 같이 확정되어 착수금 결제를 안내해 드립니다.",
        body: "착수금 결제가 확인되는 대로 제작을 시작합니다. 안내일로부터 7일 이내에 결제해 주시기 바랍니다.", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, terms: true },
      working: { subj: "착수금이 확인되었습니다 · 제작을 시작합니다", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "착수금 입금이 확인되어 제작을 시작합니다.",
        body: "진행 상황은 상담하신 채널(이메일 또는 디스코드)로 안내해 드립니다. 잔금은 결과물을 전달해 드린 후 결제하시면 됩니다.", rows: [[c.total, total], [c.paid, paid], [c.balance, bal]] },
      shipped: custom
        ? { subj: "납품 완료 · 잔금 결제 안내", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "결과물(확인용 파일)을 전달해 드렸습니다.",
          body: "결과물을 확인하신 뒤 잔금을 결제해 주시면 원본 파일을 전달해 드립니다. 납품일로부터 7일 이내에 결제해 주시기 바랍니다.", rows: [[c.total, total], [c.paid, paid], [c.due, bal]], pay: true }
        : { subj: "상품이 발송되었습니다 · 결제 안내", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "주문하신 상품을 발송했습니다.", body: "아래 금액을 결제해 주시기 바랍니다.", rows: [[c.due, bal]], pay: true },
      paid: { subj: "결제가 완료되었습니다", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "결제가 확인되었습니다. 이용해 주셔서 진심으로 감사합니다.",
        body: custom ? "원본 파일을 곧 전달해 드립니다. 결과물을 공개하실 때 아래 창작자 크레딧을 표기해 주시기 바랍니다." : "다음에도 좋은 상품으로 찾아뵙겠습니다.", rows: [[c.paid, paid || total]] },
      remind: { subj: "착수금 결제 재안내", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "착수금 결제를 안내해 드린 지 3일이 지났으나 아직 입금이 확인되지 않아 다시 안내해 드립니다.",
        body: "결제가 확인되는 대로 제작을 시작합니다. 이미 결제하셨다면 이 메일은 무시해 주시기 바랍니다. 주문을 진행하지 않으시려면 아래 '주문 취소' 버튼을 눌러 주십시오. 작업 착수 전이므로 취소 수수료는 없습니다.", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, cancel: paid === 0, terms: true },
      cancel: { subj: "주문이 취소되었습니다", hi: (n) => `${n} 님, 안녕하세요. RIF STUDIO입니다.`, lead: "아래 주문이 취소되었습니다.",
        body: "이미 결제하신 금액이 있는 경우 이용 안내 · 취소 · 환불 규정에 따라 결제하신 수단으로 환불해 드립니다.", terms: true },
    },
    ja: {
      order: { subj: "ご注文を受け付けました", hi: (n) => `${n}様`, lead: "このたびはご注文いただき、誠にありがとうございます。以下のご注文を承りました。",
        body: custom ? "担当者より追ってご連絡し、ご相談を進めてまいります。最終金額と日程が確定しましたら着手金（50%）のお支払いをご案内し、お支払いの確認をもって制作を開始いたします。" : "商品の発送後にお支払いのご案内をお送りいたします。", rows: [[c.total, total]], terms: custom },
      deposit: { subj: "着手金のお支払いのご案内", hi: (n) => `${n}様`, lead: "ご相談いただき、ありがとうございます。最終金額が以下のとおり確定いたしましたので、着手金のお支払いをご案内いたします。",
        body: "着手金のお支払いを確認次第、制作を開始いたします。ご案内日から7日以内にお支払いくださいますようお願いいたします。", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, terms: true },
      working: { subj: "着手金を確認いたしました・制作を開始いたします", hi: (n) => `${n}様`, lead: "着手金のお支払いを確認いたしましたので、制作を開始いたします。",
        body: "進行状況は、ご相談いただいた窓口（メールまたはDiscord）にてご案内いたします。残金は成果物のお渡し後にお支払いください。", rows: [[c.total, total], [c.paid, paid], [c.balance, bal]] },
      shipped: custom
        ? { subj: "納品のご案内・残金のお支払いについて", hi: (n) => `${n}様`, lead: "成果物（確認用ファイル）をお届けいたしました。",
          body: "ご確認のうえ残金をお支払いいただき次第、原本ファイルをお渡しいたします。納品日から7日以内にお支払いくださいますようお願いいたします。", rows: [[c.total, total], [c.paid, paid], [c.due, bal]], pay: true }
        : { subj: "商品発送のご案内・お支払いについて", hi: (n) => `${n}様`, lead: "ご注文の商品を発送いたしました。", body: "以下の金額をお支払いくださいますようお願いいたします。", rows: [[c.due, bal]], pay: true },
      paid: { subj: "お支払いが完了いたしました", hi: (n) => `${n}様`, lead: "お支払いを確認いたしました。ご利用いただき、誠にありがとうございます。",
        body: custom ? "原本ファイルを追ってお渡しいたします。成果物を公開される際は、以下のクリエイタークレジットのご記載をお願いいたします。" : "またのご利用を心よりお待ちしております。", rows: [[c.paid, paid || total]] },
      remind: { subj: "着手金お支払いのご案内（再送）", hi: (n) => `${n}様`, lead: "着手金のお支払いをご案内してから3日が経過いたしましたが、まだご入金が確認できておりませんので、改めてご案内いたします。",
        body: "お支払いを確認次第、制作を開始いたします。すでにお支払い済みの場合は、本メールは破棄してください。ご注文を取り消される場合は、下の「ご注文をキャンセル」ボタンを押してください。制作着手前のため、キャンセル料はかかりません。", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, cancel: paid === 0, terms: true },
      cancel: { subj: "ご注文キャンセルのお知らせ", hi: (n) => `${n}様`, lead: "以下のご注文はキャンセルとなりました。",
        body: "すでにお支払いいただいた金額がある場合は、ご利用案内・キャンセル・返金規定に基づき、お支払い方法にて返金いたします。", terms: true },
    },
    en: {
      order: { subj: "Order received", hi: (n) => `Dear ${n},`, lead: "Thank you for your order. We have received the order below.",
        body: custom ? "Our team will contact you shortly for a consultation. Once the final price and schedule are confirmed, we will request a 50% deposit, and production will begin upon receipt of payment." : "We will send payment instructions once your order has shipped.", rows: [[c.total, total]], terms: custom },
      deposit: { subj: "Deposit request", hi: (n) => `Dear ${n},`, lead: "Thank you for the consultation. The final price has been confirmed as shown below, and we kindly request the deposit.",
        body: "Production will begin as soon as the deposit is received. Please complete payment within 7 days of this notice.", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, terms: true },
      working: { subj: "Deposit received — production has begun", hi: (n) => `Dear ${n},`, lead: "We have received your deposit and production has now begun.",
        body: "We will keep you updated through your consultation channel (email or Discord). The balance is due after the work is delivered.", rows: [[c.total, total], [c.paid, paid], [c.balance, bal]] },
      shipped: custom
        ? { subj: "Delivery and balance due", hi: (n) => `Dear ${n},`, lead: "We have delivered your work for review.",
          body: "Once you have reviewed it and paid the balance, we will release the original files. Please complete payment within 7 days of delivery.", rows: [[c.total, total], [c.paid, paid], [c.due, bal]], pay: true }
        : { subj: "Your order has shipped — payment details", hi: (n) => `Dear ${n},`, lead: "Your order has been shipped.", body: "Please complete payment of the amount below.", rows: [[c.due, bal]], pay: true },
      paid: { subj: "Payment received", hi: (n) => `Dear ${n},`, lead: "We have received your payment. Thank you for your business.",
        body: custom ? "Your original files will be delivered shortly. When publishing the work, please include the creator credits below." : "We look forward to serving you again.", rows: [[c.paid, paid || total]] },
      remind: { subj: "Reminder: deposit payment", hi: (n) => `Dear ${n},`, lead: "It has been three days since we requested your deposit, and we have not yet received payment.",
        body: "Production will begin as soon as payment is received. If you have already paid, please disregard this email. If you no longer wish to proceed, please use the Cancel order button below. As work has not yet begun, no cancellation fee applies.", rows: [[c.total, total], [depL, dep], [c.due, Math.max(0, dep - paid)]], pay: true, cancel: paid === 0, terms: true },
      cancel: { subj: "Order cancelled", hi: (n) => `Dear ${n},`, lead: "The order below has been cancelled.",
        body: "If you have already made a payment, it will be refunded to your original payment method in accordance with our Terms, Cancellations & Refunds.", terms: true },
    },
  };
  const base = T[L][kind] ?? null;
  if (!base) return null;
  // ── 전액 선결제 주문 · 더 낼 금액이 없는 납품용 문구 (기본 문구는 "착수금 50% + 잔금" 기준이라 그대로 쓰면 맞지 않아요)
  const dueNow = Math.max(0, dep - paid);
  const P: Record<L, Record<string, Txt>> = {
    ko: {
      order: { ...base, body: "담당자가 곧 연락드려 상담을 진행합니다. 런칭 프로모션 상품은 최종 금액과 일정이 확정되면 전액(100%) 결제를 안내해 드리며, 결제가 확인되는 대로 제작을 시작합니다." },
      deposit: { subj: "결제 안내", hi: base.hi, lead: "상담해 주셔서 감사합니다. 최종 금액이 아래와 같이 확정되어 결제를 안내해 드립니다.",
        body: "이 주문은 전액을 먼저 결제하신 뒤 제작을 시작하며, 납품 후 추가로 결제하실 금액은 없습니다. 결제가 확인되는 대로 제작을 시작합니다. 안내일로부터 7일 이내에 결제해 주시기 바랍니다.", rows: [[c.total, total], [c.due, dueNow]], pay: true, terms: true },
      working: { subj: "결제가 확인되었습니다 · 제작을 시작합니다", hi: base.hi, lead: "결제가 확인되어 제작을 시작합니다.",
        body: "진행 상황은 상담하신 채널(이메일 또는 디스코드)로 안내해 드립니다. 전액을 결제하셨으므로 납품 후 추가로 결제하실 금액은 없습니다.", rows: [[c.total, total], [c.paid, paid]] },
      shipped: { subj: "납품이 완료되었습니다", hi: base.hi, lead: "결과물을 전달해 드렸습니다.",
        body: "결제가 모두 완료된 주문이므로 원본 파일도 함께 전달해 드리며, 추가로 결제하실 금액은 없습니다. 결과물을 확인해 주시기 바랍니다.", rows: [[c.total, total], [c.paid, paid]] },
      shippedGoods: { subj: "상품이 발송되었습니다", hi: base.hi, lead: "주문하신 상품을 발송했습니다.", body: "결제가 모두 완료되어 추가로 결제하실 금액은 없습니다.", rows: [[c.paid, paid]] },
      paid: { subj: "주문하신 작업이 완료되었습니다", hi: base.hi, lead: "주문하신 작업이 모두 완료되었습니다. 이용해 주셔서 진심으로 감사합니다.",
        body: "결과물을 공개하실 때 아래 창작자 크레딧을 표기해 주시기 바랍니다.", rows: [[c.paid, paid || total]] },
      remind: { ...base, subj: "결제 재안내", lead: "결제를 안내해 드린 지 3일이 지났으나 아직 입금이 확인되지 않아 다시 안내해 드립니다.", rows: [[c.total, total], [c.due, dueNow]] },
    },
    ja: {
      order: { ...base, body: "担当者より追ってご連絡し、ご相談を進めてまいります。ローンチプロモーション商品は、最終金額と日程が確定しましたら全額（100%）のお支払いをご案内し、お支払いの確認をもって制作を開始いたします。" },
      deposit: { subj: "お支払いのご案内", hi: base.hi, lead: "ご相談いただき、ありがとうございます。最終金額が以下のとおり確定いたしましたので、お支払いをご案内いたします。",
        body: "本ご注文は、全額を先にお支払いいただいたうえで制作を開始いたします。納品後に追加でお支払いいただく金額はございません。お支払いを確認次第、制作を開始いたしますので、ご案内日から7日以内にお支払いくださいますようお願いいたします。", rows: [[c.total, total], [c.due, dueNow]], pay: true, terms: true },
      working: { subj: "お支払いを確認いたしました・制作を開始いたします", hi: base.hi, lead: "お支払いを確認いたしましたので、制作を開始いたします。",
        body: "進行状況は、ご相談いただいた窓口（メールまたはDiscord）にてご案内いたします。全額をお支払いいただいておりますので、納品後に追加でお支払いいただく金額はございません。", rows: [[c.total, total], [c.paid, paid]] },
      shipped: { subj: "納品のご案内", hi: base.hi, lead: "成果物をお届けいたしました。",
        body: "お支払いはすべて完了しておりますので、原本ファイルもあわせてお渡しいたします。追加でお支払いいただく金額はございません。成果物をご確認くださいますようお願いいたします。", rows: [[c.total, total], [c.paid, paid]] },
      shippedGoods: { subj: "商品発送のご案内", hi: base.hi, lead: "ご注文の商品を発送いたしました。", body: "お支払いはすべて完了しておりますので、追加でお支払いいただく金額はございません。", rows: [[c.paid, paid]] },
      paid: { subj: "ご注文の制作が完了いたしました", hi: base.hi, lead: "ご注文いただいた制作がすべて完了いたしました。ご利用いただき、誠にありがとうございます。",
        body: "成果物を公開される際は、以下のクリエイタークレジットのご記載をお願いいたします。", rows: [[c.paid, paid || total]] },
      remind: { ...base, subj: "お支払いのご案内（再送）", lead: "お支払いをご案内してから3日が経過いたしましたが、まだご入金が確認できておりませんので、改めてご案内いたします。", rows: [[c.total, total], [c.due, dueNow]] },
    },
    en: {
      order: { ...base, body: "Our team will contact you shortly for a consultation. For launch promotion items, once the final price and schedule are confirmed we will request payment in full (100%), and production will begin upon receipt of payment." },
      deposit: { subj: "Payment request", hi: base.hi, lead: "Thank you for the consultation. The final price has been confirmed as shown below, and we kindly request payment.",
        body: "This order is paid in full in advance, so there will be no balance due after delivery. Production will begin as soon as payment is received. Please complete payment within 7 days of this notice.", rows: [[c.total, total], [c.due, dueNow]], pay: true, terms: true },
      working: { subj: "Payment received — production has begun", hi: base.hi, lead: "We have received your payment and production has now begun.",
        body: "We will keep you updated through your consultation channel (email or Discord). As the order has been paid in full, there will be no balance due after delivery.", rows: [[c.total, total], [c.paid, paid]] },
      shipped: { subj: "Your work has been delivered", hi: base.hi, lead: "We have delivered your work.",
        body: "As the order has been paid in full, the original files are included with this delivery and there is nothing further to pay. Please review the work at your convenience.", rows: [[c.total, total], [c.paid, paid]] },
      shippedGoods: { subj: "Your order has shipped", hi: base.hi, lead: "Your order has been shipped.", body: "The order has been paid in full, so there is nothing further to pay.", rows: [[c.paid, paid]] },
      paid: { subj: "Your order is complete", hi: base.hi, lead: "Your order is now complete. Thank you for your business.",
        body: "When publishing the work, please include the creator credits below.", rows: [[c.paid, paid || total]] },
      remind: { ...base, subj: "Reminder: payment", lead: "It has been three days since we requested payment, and we have not yet received it.", rows: [[c.total, total], [c.due, dueNow]] },
    },
  };
  if (kind === "order") return custom && promo ? P[L].order : base;
  if (kind === "shipped" && total > 0 && bal === 0) return custom ? P[L].shipped : P[L].shippedGoods;
  if (full && (kind === "deposit" || kind === "working" || kind === "remind" || (kind === "paid" && custom))) return P[L][kind];
  return base;
}

const row = (k: string, v: string, strong = false) =>
  `<tr><td style="padding:8px 0;border-bottom:1px solid ${LINE};color:${strong ? "#1d1b26" : MUT};${strong ? "font-weight:800" : ""}">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid ${LINE};text-align:right;white-space:nowrap;${strong ? `font-weight:800;color:${AC}` : ""}">${esc(v)}</td></tr>`;

Deno.serve(async (req) => {
  const h = { "Content-Type": "application/json" };
  const out = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: h });
  try {
    const { id } = await req.json();
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: q } = await sb.from("store_mail_queue").select("*").eq("id", Number(id) || 0).maybeSingle();
    if (!q) return out({ error: "not queued" }, 404);
    if (q.sent_at) return out({ ok: true, already: true });
    // 먼저 잠가서 두 번 보내지 않게
    const { data: lock } = await sb.from("store_mail_queue").update({ sent_at: new Date().toISOString(), error: null }).eq("id", q.id).is("sent_at", null).select("id");
    if (!lock || !lock.length) return out({ ok: true, already: true });
    const fail = async (e: string, s = 500) => { await sb.from("store_mail_queue").update({ sent_at: null, error: e.slice(0, 300) }).eq("id", q.id); return out({ error: e }, s); };

    const { data: o } = await sb.from("store_orders").select("id,no,name,email,discord,phone,items,subtotal,ship,total,deposit,paid_amount,status,lang,country,cancel_token,deposit_requested_at").eq("id", q.order_id).maybeSingle();
    if (!o) return await fail("no order", 400);
    const key0 = Deno.env.get("RESEND_API_KEY");
    // 대표 알림: 착수금 요청 3일 경과 · 미입금 (손님 이메일이 없어도 보내요)
    if (q.kind === "remind_staff") {
      if (!key0) return await fail("mail not configured", 503);
      const fmt = (d: string) => d ? new Date(d).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }) : "-";
      const lines: [string, string][] = [["주문번호", o.no], ["주문자", o.name], ["이메일", o.email || "없음"], ["디스코드", o.discord || "없음"], ["휴대폰", o.phone || "없음"],
        ["총 금액", won(o.total)], ["착수금", won(o.deposit)], ["받은 금액", won(o.paid_amount)], ["착수금 요청일", fmt(o.deposit_requested_at)], ["손님 재안내 메일", o.email ? "보냄 (취소 버튼 포함)" : "이메일 없음 — 디스코드로 직접 연락해 주세요"]];
      const html = `<div style="font-family:'Pretendard','Noto Sans KR',Arial,sans-serif;font-size:14px;line-height:1.7;color:#1d1b26;max-width:560px"><div style="border-bottom:2px solid ${AC};padding-bottom:8px;margin-bottom:14px;font-weight:800;letter-spacing:2px">RIF STUDIO · 스토어 알림</div><p>착수금을 요청한 지 3일이 지났지만 아직 입금이 확인되지 않은 주문이 있습니다. 통장을 확인해 입금이 있으면 인트라넷에서 '입금 확인'을 눌러 주시고, 연락이 없으면 손님께 확인하거나 주문을 취소해 주십시오.</p><table style="width:100%;border-collapse:collapse">${lines.map(([k, v]) => row(k, v)).join("")}</table><p style="margin-top:16px"><a href="https://rif-studio.com/intranet/" style="display:inline-block;padding:9px 20px;border-radius:99px;background:${AC};color:#fff;text-decoration:none;font-weight:700">인트라넷 열기</a></p></div>`;
      const text = "착수금 요청 3일 경과 · 미입금 주문\n\n" + lines.map(([k, v]) => k + ": " + v).join("\n") + "\n\nhttps://rif-studio.com/intranet/";
      const r0 = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key0}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: [STAFF], subject: `[스토어 알림] 착수금 미입금 3일 경과 · ${o.no} ${o.name}`, html, text }) });
      if (!r0.ok) { const t = await r0.text().catch(() => ""); console.error("resend", r0.status, t); return await fail("send failed " + r0.status, 502); }
      return out({ ok: true });
    }
    if (!o.email) return await fail("no email", 400);
    const L: L = o.lang === "ja" || o.lang === "en" ? o.lang : "ko";
    const items = (o.items || []) as { name: string; qty: number; unit: number; kind?: string; opts?: Record<string, string> }[];
    const custom = items.some((i) => i.kind !== "goods");
    // 주문 접수 메일: 한정 수량(런칭 프로모션) 상품이 들어 있으면 착수금 50%가 아니라 전액 선결제로 안내해요
    let promo = false;
    if (q.kind === "order" && custom) {
      const pids = [...new Set(items.map((i) => (i as { id?: string }).id).filter(Boolean))] as string[];
      if (pids.length) {
        const { data: pp } = await sb.from("store_products").select("id,pack").in("id", pids);
        // deno-lint-ignore no-explicit-any
        promo = (pp || []).some((x: any) => !!(x.pack && x.pack.limit));
      }
    }
    const T = content(q.kind, L, o, custom, promo);
    if (!T) return await fail("unknown kind", 400);
    const c = C[L];
    // 결제 완료(맞춤 제작): 주문한 상품 · 고른 담당으로 창작자 크레딧을 만들어 붙여요
    let cred: string[] = [];
    if (q.kind === "paid" && custom) {
      const ids = [...new Set(items.map((i) => (i as { id?: string }).id).filter(Boolean))] as string[];
      const { data: ps } = ids.length ? await sb.from("store_products").select("id,pack").in("id", ids) : { data: [] };
      const ROLE: Record<string, string> = { song: "Music", mix: "Mix & Mastering", art: "Illust", video: "Video Editing", direct: "Direction" };
      const ORDER = ["song", "mix", "art", "video", "direct"];
      const by: Record<string, string[]> = {};
      // deno-lint-ignore no-explicit-any
      for (const it of items as any[]) {
        const pk = (ps || []).find((x: { id: string }) => x.id === it.id)?.pack;
        // deno-lint-ignore no-explicit-any
        for (const part of (pk?.parts || []) as any[]) {
          if (!ROLE[part.key]) continue;
          // deno-lint-ignore no-explicit-any
          let who = (part.who || []) as any[];
          if (part.opt) { const ch = it.opts?.[part.opt]; who = who.filter((w) => (w.val || w.name) === ch || w.name === ch || w.en === ch); }
          for (const w of who) { const n = w.en || w.name; /* 크레딧은 모든 언어에서 영문 표기 */ (by[part.key] = by[part.key] || []); if (n && !by[part.key].includes(n)) by[part.key].push(n); }
        }
      }
      cred = ORDER.filter((k) => by[k]?.length).map((k) => `${ROLE[k]} : ${by[k].join(" / ")}`);
      if (cred.length) cred.push("Produced by RIF STUDIO");
    }
    const { data: st } = await sb.from("store_settings").select("pay_guide").eq("id", 1).maybeSingle();
    const guide = String(st?.pay_guide || "").trim();
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return await fail("mail not configured", 503);

    const optTx = (i: { opts?: Record<string, string> }) => Object.entries(i.opts || {}).map(([k, v]) => k + ": " + v).join(" · ");
    const itemRows = items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid ${LINE}">${esc(i.name)}${optTx(i) ? `<br><span style="font-size:12px;color:${MUT}">${esc(optTx(i))}</span>` : ""}<br><span style="font-size:12px;color:${MUT}">× ${i.qty}</span></td><td style="padding:8px 0;border-bottom:1px solid ${LINE};text-align:right;white-space:nowrap">${won(i.unit * i.qty)}</td></tr>`).join("");
    const shipRow = o.ship ? row(c.ship, won(o.ship)) : "";
    const amt = (T.rows || []).map(([k, v], i, a) => row(k, won(v), i === a.length - 1)).join("");
    const payBox = T.pay ? `<div style="margin:16px 0;padding:14px 16px;border-radius:12px;background:${SOFT};border:1px solid ${LINE};font-size:14px"><div style="font-weight:700;color:${AC};margin-bottom:6px">${c.payT}</div>${guide ? esc(guide).replace(/\n/g, "<br>") : esc(c.bankNone)}<br><span style="color:${MUT};font-size:13px">${esc(c.pp)}</span></div>` : "";
    const html = `<div style="font-family:'Pretendard','Noto Sans KR','Noto Sans JP','Hiragino Sans',Arial,sans-serif;font-size:15px;line-height:1.75;color:#1d1b26;max-width:560px">
<div style="border-bottom:2px solid ${AC};padding-bottom:10px;margin-bottom:18px"><span style="font-size:16px;font-weight:800;letter-spacing:3px">RIF STUDIO</span></div>
<p style="margin:0 0 6px">${esc(T.hi(o.name))}</p><p style="margin:0 0 14px">${esc(T.lead)}</p>
<div style="margin:14px 0;padding:12px 18px;border-radius:12px;background:${SOFT};text-align:center"><div style="font-size:12px;color:${MUT}">${c.no}</div><div style="font-size:24px;font-weight:800;letter-spacing:3px;color:${AC}">${esc(o.no)}</div></div>
<div style="font-size:13px;color:${MUT};margin-top:16px">${c.items}</div>
<table style="width:100%;border-collapse:collapse;font-size:14px">${itemRows}${shipRow}${amt}</table>
${T.body ? `<p style="margin:16px 0 0">${esc(T.body)}</p>` : ""}${payBox}${cred.length ? `<div style="margin:16px 0;padding:14px 16px;border-radius:12px;background:${SOFT};border:1px solid ${LINE}"><div style="font-weight:700;color:${AC};margin-bottom:4px">${esc(c.credT)}</div><div style="font-size:12px;color:${MUT};margin-bottom:8px">${esc(c.credN)}</div><div style="font-family:Menlo,Consolas,monospace;font-size:14px;line-height:1.8;background:#fff;border:1px dashed ${LINE};border-radius:8px;padding:10px 14px">${cred.map(esc).join("<br>")}</div></div>` : ""}
<p style="margin:18px 0"><a href="${STORE}" style="display:inline-block;padding:10px 22px;border-radius:99px;background:${AC};color:#fff;text-decoration:none;font-weight:700">${c.look}</a>${T.cancel && o.cancel_token ? ` <a href="${STORE}?cancel=${o.cancel_token}" style="display:inline-block;margin-left:8px;padding:9px 20px;border-radius:99px;border:1px solid ${LINE};color:#1d1b26;text-decoration:none;font-weight:700">${c.cancelBtn}</a>` : ""}</p>
<p style="font-size:13px;color:${MUT};margin:0">${esc(c.lookNote)}${T.terms ? `<br><a href="${TERMS}" style="color:${AC}">${esc(c.terms)}</a>` : ""}</p>
<p style="margin-top:18px">${esc(c.q)}<br>${esc(c.bye).replace(/\n/g, "<br>")}</p>
<div style="border-top:1px solid ${LINE};margin-top:22px;padding-top:12px;line-height:1.5;font-size:11px;color:${MUT}"><b style="color:#1d1b26;letter-spacing:2px">RIF STUDIO</b> · PANGYO • TOKYO • NEW YORK<br>리후 스튜디오(RIF STUDIO) · 사업자등록번호 698-32-01786<br>(13529) 경기도 성남시 분당구 판교역로 136, B1030호 가21호 · store@rif-studio.com</div></div>`;
    const text = [T.hi(o.name), T.lead, "", `${c.no}: ${o.no}`, ...items.map((i) => `- ${i.name}${optTx(i) ? " (" + optTx(i) + ")" : ""} × ${i.qty}  ${won(i.unit * i.qty)}`),
      ...(o.ship ? [`${c.ship}: ${won(o.ship)}`] : []), ...(T.rows || []).map(([k, v]) => `${k}: ${won(v)}`), "", T.body || "",
      ...(T.pay ? ["", c.payT, guide || c.bankNone, c.pp] : []), ...(cred.length ? ["", `[${c.credT}]`, c.credN, ...cred] : []), "", `${c.look}: ${STORE}`, ...(T.cancel && o.cancel_token ? [`${c.cancelBtn}: ${STORE}?cancel=${o.cancel_token}`] : []), c.lookNote, ...(T.terms ? [`${c.terms}: ${TERMS}`] : []), "", c.q, c.bye,
      "", "RIF STUDIO · 698-32-01786"].join("\n");
    const subj = `[RIF STUDIO] ${T.subj} · ${c.no} ${o.no}`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [o.email], reply_to: REPLY_TO, subject: subj, html, text }),
    });
    if (!res.ok) { const t = await res.text().catch(() => ""); console.error("resend", res.status, t); return await fail("send failed " + res.status, 502); }
    if (q.kind === "order") await sb.from("store_orders").update({ mail_sent_at: new Date().toISOString() }).eq("id", o.id);
    return out({ ok: true });
  } catch (e) {
    console.error(e);
    return out({ error: "server error" }, 500);
  }
});
