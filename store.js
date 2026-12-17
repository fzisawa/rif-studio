/* RIF STUDIO Official Store — 상품 목록 · 상세 · 장바구니 · 주문 접수 · 주문 조회
   가격·배송비·재고는 주문할 때 서버(store_order)가 다시 계산해요. 장바구니는 이 브라우저에만 저장돼요. */
(async()=>{
const root=document.getElementById("store");if(!root)return;
const T={
 ko:{plan:"플랜",mix:"믹싱",illust:"일러스트",video:"영상",goods:"굿즈",all:"전체",soldout:"품절",cart:"장바구니",add:"장바구니 담기",buy:"구매하기",ask:"문의하기",ext:"스토어에서 구매",qty:"수량",ship:"배송비",free:"무료",freeOver:"원 이상 무료배송",total:"총 상품 금액",sub:"상품 금액",pay:"결제 예정 금액",empty:"장바구니가 비어 있습니다.",order:"주문하기",remove:"삭제",choose:"선택",detail:"상세 정보",policy:"배송 · 교환 · 반품 안내",added:"장바구니에 담았습니다.",opt:"옵션을 선택해 주십시오.",
  ckTitle:"주문서",name:"주문자 이름",email:"이메일",phone:"휴대폰 번호",zip:"우편번호",addr:"받는 주소",memo:"요청 사항 (선택)",dc:"디스코드 아이디",em2:"이메일",ct:"연락처 (이메일 또는 디스코드 아이디 중 하나 이상 입력)",ctNeed:"이메일 또는 디스코드 아이디 중 하나 이상을 입력해 주십시오.",ph2:"휴대폰 번호 (선택)",phShip:"휴대폰 번호 (배송용 · 필수)",lookCt:"이메일 또는 디스코드 아이디",totC:"총 금액 (상담 후 착수금 50% 결제)",tot:"총 금액",agree:"주문 내용, 배송 · 교환 · 반품 안내 및 개인정보 수집(주문 처리 목적)에 동의합니다.",place:"주문 접수하기",back:"장바구니로",doneT:"주문이 접수되었습니다",doneNo:"주문번호",doneMail:"주문번호를 이메일로 보내 드렸습니다. 주문 조회에서 이름과 이메일(또는 디스코드 아이디)을 입력하시면 언제든 확인하실 수 있습니다.",doneNoMail:"주문번호를 꼭 메모해 두십시오. 상담은 디스코드로 연락드리며, 주문 조회에서 이름과 디스코드 아이디를 입력하시면 언제든 확인하실 수 있습니다.",keep:"쇼핑 계속하기",
  cxT:"주문 취소",cxLead:"아래 주문을 취소하시겠습니까? 작업 착수 전이므로 취소 수수료는 없습니다.",cxBtn:"주문 취소하기",cxKeep:"취소하지 않기",cxDone:"주문이 취소되었습니다. 취소 확인 메일을 보내 드렸습니다.",cxAlready:"이미 취소된 주문입니다.",cxNo:"이 주문은 이미 작업이 시작되었거나 결제가 확인되어 이 화면에서 취소할 수 없습니다. 취소를 원하시면 store@rif-studio.com으로 문의해 주시기 바랍니다.",cxBad:"주문을 찾을 수 없습니다. 메일의 링크를 다시 확인해 주시기 바랍니다.",cxErr:"취소하지 못했습니다. 잠시 후 다시 시도해 주시기 바랍니다.",
  look:"주문 조회",lookBtn:"조회하기",noOrder:"주문 내역을 찾을 수 없습니다. 주문 시 입력하신 이름과 이메일 또는 디스코드 아이디를 확인해 주십시오.",st:{new:"주문 접수 완료",deposit:"착수금 결제 안내",working:"착수금 확인 · 제작 중",shipped:"발송 완료 · 결제 안내",shippedD:"납품 완료 · 잔금 결제 안내",paid:"결제 완료",done:"완료",cancel:"취소"},stP:{deposit:"결제 안내",working:"결제 확인 · 제작 중",shipped:"납품 완료"},dueNow:"이번 결제 금액",depL:"착수금",partL:"파트 기준 금액",partN:{"일러":"일러스트"},paidL:"결제 완료 금액",later:"맞춤 제작 상품은 상담으로 금액과 일정을 확정한 뒤 착수금(판매가의 50%) 결제를 안내해 드리며, 잔금은 납품 후 결제하시면 됩니다. 굿즈는 발송 후 결제하시면 됩니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 국내는 계좌 입금, 해외는 PayPal로 결제하실 수 있습니다.",laterKR:"맞춤 제작 상품은 상담으로 금액과 일정을 확정한 뒤 착수금(판매가의 50%) 결제를 안내해 드리며, 잔금은 납품 후 결제하시면 됩니다. 굿즈는 발송 후 결제하시면 됩니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 결제는 계좌 입금으로 진행됩니다.",laterPP:"맞춤 제작 상품은 상담으로 금액과 일정을 확정한 뒤 착수금(판매가의 50%) 결제를 안내해 드리며, 잔금은 납품 후 결제하시면 됩니다. 굿즈는 발송 후 결제하시면 됩니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 결제는 PayPal로 진행됩니다.",laterP:"런칭 프로모션 상품이 포함된 주문은 상담으로 금액과 일정을 확정한 뒤 전액(100%) 결제를 안내해 드리며, 결제가 확인되는 대로 제작을 시작합니다. 잔금은 없습니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 국내는 계좌 입금, 해외는 PayPal로 결제하실 수 있습니다.",laterPKR:"런칭 프로모션 상품이 포함된 주문은 상담으로 금액과 일정을 확정한 뒤 전액(100%) 결제를 안내해 드리며, 결제가 확인되는 대로 제작을 시작합니다. 잔금은 없습니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 결제는 계좌 입금으로 진행됩니다.",laterPPP:"런칭 프로모션 상품이 포함된 주문은 상담으로 금액과 일정을 확정한 뒤 전액(100%) 결제를 안내해 드리며, 결제가 확인되는 대로 제작을 시작합니다. 잔금은 없습니다. 결제 안내는 주문 조회에서 확인하실 수 있습니다. 결제는 PayPal로 진행됩니다.",
  closed:"현재 판매 준비 중입니다. 곧 오픈합니다.",soon:"Coming soon",planNote:"플랜은 배송 없이 작업으로 진행됩니다.",err:"주문하지 못했습니다: ",
  e:{"store closed":"현재 주문을 받지 않습니다.","bad email":"이메일 형식을 확인해 주십시오.","bad phone":"휴대폰 번호를 확인해 주십시오.","contact required":"이메일 또는 디스코드 아이디 중 하나 이상을 입력해 주십시오.","bad discord":"디스코드 아이디를 확인해 주십시오. (영문 소문자 · 숫자 · _ . 2~32자)","phone required for shipping":"굿즈 배송을 위해 휴대폰 번호를 입력해 주십시오.","address required":"받는 주소와 우편번호를 입력해 주십시오.","name required":"이름을 입력해 주십시오.","too many":"잠시 후 다시 시도해 주십시오.","out of stock":"재고가 부족한 상품이 있습니다","not for sale":"현재 구매할 수 없는 상품이 있습니다","bad option":"옵션을 다시 선택해 주십시오"},biz:"사업자 정보",ppT:"해외 결제 (PayPal · 해외 카드)",ppAmt:"결제 금액",ppNote:"해외 거주 고객 전용 결제 수단입니다. PayPal 정책상 한국 PayPal 계정 및 한국 카드로는 결제하실 수 없으니, 국내에서는 계좌 입금을 이용해 주시기 바랍니다. (원화 금액을 결제 시점의 환율로 달러로 환산해 결제됩니다)",ppOk:"결제가 완료되었습니다. 감사합니다.",ppErr:"결제를 완료하지 못했습니다. 다시 시도하시거나 계좌 입금으로 진행해 주십시오.",ppPaid:"PayPal로 결제 완료",ppGo:"결제 창이 안 열리면: PayPal 결제 페이지로 이동",ppCancel:"PayPal 결제가 취소되었습니다."},
 ja:{plan:"プラン",mix:"ミキシング",illust:"イラスト",video:"映像",goods:"グッズ",all:"すべて",soldout:"売り切れ",cart:"カート",add:"カートに入れる",buy:"購入する",ask:"お問い合わせ",ext:"ストアで購入",qty:"数量",ship:"送料",free:"無料",freeOver:"ウォン以上で送料無料",total:"商品合計",sub:"商品金額",pay:"お支払い予定額",empty:"カートは空です。",order:"注文する",remove:"削除",choose:"選択",detail:"詳細",policy:"配送・交換・返品について",added:"カートに入れました。",opt:"オプションを選んでください。",
  ckTitle:"ご注文",name:"お名前",email:"メールアドレス",phone:"電話番号",zip:"郵便番号",addr:"お届け先住所",memo:"ご要望（任意）",dc:"Discord ID",em2:"メールアドレス",ct:"ご連絡先（メールアドレスまたはDiscord IDのいずれか以上）",ctNeed:"メールアドレスまたはDiscord IDのいずれかをご入力ください。",ph2:"電話番号（任意）",phShip:"電話番号（配送用 · 必須）",lookCt:"メールアドレスまたはDiscord ID",totC:"合計金額（ご相談後に着手金50%をお支払い）",tot:"合計金額",agree:"ご注文内容、配送・交換・返品に関するご案内、および個人情報の収集（注文処理のため）に同意いたします。",place:"注文を確定する",back:"カートに戻る",doneT:"ご注文を受け付けました",doneNo:"注文番号",doneMail:"注文番号をメールでお送りいたしました。注文照会でお名前とメールアドレス（またはDiscord ID）をご入力いただくと、いつでもご確認いただけます。",doneNoMail:"注文番号を必ずお控えください。ご相談はDiscordにてご連絡いたします。注文照会でお名前とDiscord IDをご入力いただくと、いつでもご確認いただけます。",keep:"買い物を続ける",
  cxT:"ご注文のキャンセル",cxLead:"以下のご注文をキャンセルしますか？制作着手前のため、キャンセル料はかかりません。",cxBtn:"注文をキャンセルする",cxKeep:"キャンセルしない",cxDone:"ご注文をキャンセルいたしました。確認メールをお送りしました。",cxAlready:"このご注文はすでにキャンセル済みです。",cxNo:"このご注文はすでに制作が始まっているか、お支払いが確認済みのため、この画面からはキャンセルできません。store@rif-studio.com までお問い合わせください。",cxBad:"ご注文が見つかりません。メールのリンクをご確認ください。",cxErr:"キャンセルできませんでした。しばらくしてから再度お試しください。",
  look:"注文照会",lookBtn:"照会する",noOrder:"注文が見つかりません。ご注文時のお名前とメールアドレスまたはDiscord IDをご確認ください。",st:{new:"ご注文受付済み",deposit:"着手金のお支払いのご案内",working:"着手金確認済み・制作中",shipped:"発送済み・お支払いのご案内",shippedD:"納品済み・残金のお支払いのご案内",paid:"お支払い確認済み",done:"完了",cancel:"キャンセル"},stP:{deposit:"お支払いのご案内",working:"お支払い確認済み・制作中",shipped:"納品済み"},dueNow:"今回のお支払い金額",depL:"着手金",partL:"パート基準金額",partN:{"믹싱":"ミックス","일러":"イラスト","일러스트":"イラスト","영상":"映像","곡":"楽曲制作"},paidL:"お支払い済み金額",later:"オーダーメイド商品は、ご相談で金額と日程を確定した後、着手金（販売価格の50%）のお支払いをご案内いたします。残金は納品後にお支払いください。グッズは発送後のお支払いです。お支払いのご案内は注文照会でご確認いただけます。国内は銀行振込、海外はPayPalにてお支払いいただけます。",laterKR:"オーダーメイド商品は、ご相談で金額と日程を確定した後、着手金（販売価格の50%）のお支払いをご案内いたします。残金は納品後にお支払いください。グッズは発送後のお支払いです。お支払いのご案内は注文照会でご確認いただけます。お支払いは銀行振込にてお願いいたします。",laterPP:"オーダーメイド商品は、ご相談で金額と日程を確定した後、着手金（販売価格の50%）のお支払いをご案内いたします。残金は納品後にお支払いください。グッズは発送後のお支払いです。お支払いのご案内は注文照会でご確認いただけます。お支払いはPayPalにてお願いいたします。",laterP:"ローンチプロモーション商品を含むご注文は、ご相談で金額と日程を確定した後、全額（100%）のお支払いをご案内いたします。お支払いの確認をもって制作を開始し、残金はございません。お支払いのご案内は注文照会でご確認いただけます。国内は銀行振込、海外はPayPalにてお支払いいただけます。",laterPKR:"ローンチプロモーション商品を含むご注文は、ご相談で金額と日程を確定した後、全額（100%）のお支払いをご案内いたします。お支払いの確認をもって制作を開始し、残金はございません。お支払いのご案内は注文照会でご確認いただけます。お支払いは銀行振込にてお願いいたします。",laterPPP:"ローンチプロモーション商品を含むご注文は、ご相談で金額と日程を確定した後、全額（100%）のお支払いをご案内いたします。お支払いの確認をもって制作を開始し、残金はございません。お支払いのご案内は注文照会でご確認いただけます。お支払いはPayPalにてお願いいたします。",
  closed:"現在、販売準備中です。もうすぐオープン！",soon:"Coming soon",planNote:"プランは配送なしで制作として進みます。",err:"注文できませんでした: ",
  e:{"store closed":"現在、注文を受け付けていません。","bad email":"メールアドレスをご確認ください。","bad phone":"電話番号をご確認ください。","contact required":"メールアドレスまたはDiscord IDのいずれかをご入力ください。","bad discord":"Discord IDをご確認ください。（英小文字・数字・_ . 2〜32文字）","phone required for shipping":"グッズ配送のため電話番号をご入力ください。","address required":"住所と郵便番号を入力してください。","name required":"お名前を入力してください。","too many":"しばらくしてから再度お試しください。","out of stock":"在庫が足りない商品があります","not for sale":"現在購入できない商品があります","bad option":"オプションを選び直してください"},biz:"事業者情報",ppT:"PayPal・カードですぐにお支払い",ppAmt:"お支払い金額",ppNote:"ウォン建ての金額を、お支払い時点の為替レートで米ドルに換算してお支払いいただきます。",ppOk:"お支払いが完了いたしました。誠にありがとうございます。",ppErr:"お支払いを完了できませんでした。もう一度お試しください。",ppPaid:"PayPalでお支払い済み",ppGo:"決済画面が開かない場合：PayPalのページへ移動",ppCancel:"PayPalでのお支払いをキャンセルしました。"},
 en:{plan:"Plan",mix:"Mixing",illust:"Illustration",video:"Video",goods:"Goods",all:"All",soldout:"Sold out",cart:"Cart",add:"Add to cart",buy:"Buy now",ask:"Ask us",ext:"Buy at store",qty:"Qty",ship:"Shipping",free:"Free",freeOver:" KRW+ ships free",total:"Items total",sub:"Items",pay:"Total due",empty:"Your cart is empty.",order:"Check out",remove:"Remove",choose:"Choose",detail:"Details",policy:"Shipping, exchanges & returns",added:"Added to your cart.",opt:"Please choose an option.",
  ckTitle:"Checkout",name:"Your name",email:"Email",phone:"Phone",zip:"Postal code",addr:"Shipping address",memo:"Notes (optional)",dc:"Discord ID",em2:"Email",ct:"Contact (email or Discord ID — at least one)",ctNeed:"Please enter your email or Discord ID.",ph2:"Phone (optional)",phShip:"Phone (for shipping · required)",lookCt:"Email or Discord ID",totC:"Total (50% deposit due after consultation)",tot:"Total",agree:"I agree to the order details, the shipping, exchange and return policy, and the collection of my personal information for order processing.",place:"Place order",back:"Back to cart",doneT:"Your order is in",doneNo:"Order number",doneMail:"We have emailed you your order number. You can check your order at any time under Order lookup using your name and email (or Discord ID).",doneNoMail:"Please keep a note of your order number. We will contact you on Discord for the consultation, and you can check your order at any time under Order lookup using your name and Discord ID.",keep:"Keep shopping",
  cxT:"Cancel order",cxLead:"Would you like to cancel the order below? As work has not yet begun, no cancellation fee applies.",cxBtn:"Cancel this order",cxKeep:"Keep my order",cxDone:"Your order has been cancelled. A confirmation email has been sent.",cxAlready:"This order has already been cancelled.",cxNo:"This order can no longer be cancelled here because work has begun or payment has been received. Please contact store@rif-studio.com.",cxBad:"We couldn't find this order. Please check the link in your email.",cxErr:"We couldn't cancel the order. Please try again later.",
  look:"Order lookup",lookBtn:"Look up",noOrder:"We couldn't find an order. Please check the name and the email or Discord ID you ordered with.",st:{new:"Order received",deposit:"Deposit payment due",working:"Deposit received · in production",shipped:"Shipped · payment due",shippedD:"Delivered · balance due",paid:"Payment confirmed",done:"Completed",cancel:"Cancelled"},stP:{deposit:"Payment due",working:"Payment received · in production",shipped:"Delivered"},dueNow:"Amount due now",depL:"Deposit",partL:"Part base amount",partN:{"믹싱":"Mixing","일러":"Illustration","일러스트":"Illustration","영상":"Video","곡":"Song"},paidL:"Paid to date",later:"For custom work, we will request a 50% deposit once the price and schedule are confirmed in consultation; the balance is due upon delivery. Goods are paid for after shipment. Payment details are available under Order lookup. Payment is by bank transfer in Korea or PayPal from abroad.",laterKR:"For custom work, we will request a 50% deposit once the price and schedule are confirmed in consultation; the balance is due upon delivery. Goods are paid for after shipment. Payment details are available under Order lookup. Payment is by bank transfer.",laterPP:"For custom work, we will request a 50% deposit once the price and schedule are confirmed in consultation; the balance is due upon delivery. Goods are paid for after shipment. Payment details are available under Order lookup. Payment is by PayPal.",laterP:"For orders that include a launch promotion item, we will request payment in full (100%) once the price and schedule are confirmed in consultation; production begins upon receipt of payment and there is no balance payment. Payment details are available under Order lookup. Payment is by bank transfer in Korea or PayPal from abroad.",laterPKR:"For orders that include a launch promotion item, we will request payment in full (100%) once the price and schedule are confirmed in consultation; production begins upon receipt of payment and there is no balance payment. Payment details are available under Order lookup. Payment is by bank transfer.",laterPPP:"For orders that include a launch promotion item, we will request payment in full (100%) once the price and schedule are confirmed in consultation; production begins upon receipt of payment and there is no balance payment. Payment details are available under Order lookup. Payment is by PayPal.",
  closed:"The store is getting ready. Opening soon!",soon:"Coming soon",planNote:"Plans are delivered as work, with no shipping.",err:"We couldn't place your order: ",
  e:{"store closed":"We're not taking orders right now.","bad email":"Please check your email.","bad phone":"Please check your phone number.","contact required":"Please enter your email or Discord ID.","bad discord":"Please check your Discord ID (lowercase letters, numbers, _ and ., 2–32 characters).","phone required for shipping":"Please enter a phone number for shipping.","address required":"Please enter your address and postal code.","name required":"Please enter your name.","too many":"Please try again in a moment.","out of stock":"An item is out of stock","not for sale":"An item isn't available right now","bad option":"Please choose the options again"},biz:"Business information",ppT:"Pay now with PayPal or card",ppAmt:"Amount",ppNote:"Your KRW total is converted to US dollars at the exchange rate at the time of payment.",ppOk:"Payment complete. Thank you for your business.",ppErr:"We couldn't complete the payment. Please try again.",ppPaid:"Paid with PayPal",ppGo:"Window not opening? Go to the PayPal page",ppCancel:"PayPal payment was cancelled."}};
/* 패키지(플랜) 화면 문구 */
Object.assign(T.ko,{prev:"대표 계정에게만 보이는 미리보기입니다. 비공개 상품도 테스트 주문할 수 있으며, 고객에게는 아직 Coming soon으로 표시됩니다.",draft:"비공개",view:"자세히 보기",listp:"정가",packWas:"개별 구매 시 최대",first:n=>"선착순 "+n+"건",left:n=>n+"건 남음",menuT:"가격표",refT:"타입별 참고 영상",menuAdd:"추가 옵션",menuEtc:"별도 견적",vn:(a,b)=>(a&&b?"~ 표시와 별도 견적 항목은":a?"~ 표시가 붙은 항목은":"별도 견적 항목은")+" 작업 내용에 따라 금액이 달라집니다. 주문 후 상담에서 확정합니다.",folioT:"포트폴리오",stepK:{mix:[["상담","리후가 직접 연락드려 곡과 원하시는 방향을 함께 정하고, 최종 금액과 일정을 확정합니다."],["착수금 결제 · 제작","착수금(50%) 결제가 확인되면 믹싱을 시작합니다."]],illust:[["상담","리후가 직접 연락드려 캐릭터 자료와 원하시는 구도 · 분위기를 함께 정하고, 금액이 달라지는 항목과 일정을 확정합니다."],["착수금 결제 · 제작","착수금(50%) 결제가 확인되면 작업을 시작합니다."]],video:[["상담","리후가 직접 연락드려 곡과 원하시는 연출을 함께 정하고, 최종 금액과 일정을 확정합니다."],["착수금 결제 · 제작","착수금(50%) 결제가 확인되면 영상 제작을 시작합니다."]]},inc:"구성",team:"만드는 사람들",teamNote:"담당자를 선택할 수 있는 파트는 작업물을 보시고 직접 선택해 주십시오.",flow:"진행 순서",roles:{song:"곡 제작",mix:"믹싱",art:"일러스트",video:"영상",direct:"디렉팅"},pick:"이 담당으로 선택",picked:"선택됨",folio:"포트폴리오 전체 보기",play:"재생",payLater:"착수금(50%)은 상담에서 금액이 확정된 후, 잔금은 납품 후에 결제합니다.",payLaterP:"런칭 프로모션 상품은 상담에서 금액이 확정된 후 전액(100%)을 먼저 결제합니다. 잔금은 없습니다.",stepsP:[["결제 · 제작","전액(100%) 결제가 확인되면 믹싱 · 일러스트 · 영상 제작을 시작합니다. 국내는 계좌 입금, 해외는 PayPal로 결제하실 수 있습니다."],["납품","최종 파일을 전달해 드립니다. 추가로 결제하실 금액은 없습니다."]],askPre:"주문 전 문의하기",
  steps:[["주문 접수","주문 시점에는 결제가 필요하지 않습니다. 성함과 연락처를 남겨 주시기 바랍니다."],["디렉팅","리후가 직접 연락드려 곡과 방향을 함께 정하고, 최종 금액과 일정을 확정합니다."],["착수금 결제 · 제작","착수금(판매가의 50%) 결제가 확인되면 믹싱 · 일러스트 · 영상 제작을 시작합니다."],["납품 · 잔금 결제","결과물을 확인하신 뒤 잔금을 결제해 주시면 최종 파일을 전달해 드립니다. 국내는 계좌 입금, 해외는 PayPal로 결제하실 수 있습니다."]]});
Object.assign(T.ja,{freeOverC:"以上で送料無料",fxN:(k,d)=>"円表示の金額は、本日の為替レート（100円＝約"+k+"ウォン"+(d?"、"+d+"更新":"")+"）による目安です。ご請求は韓国ウォン建てで、海外からのお支払いはPayPal（米ドル建て）となり、お支払い時点のレートで換算いたします。",prev:"代表アカウントにのみ表示されるプレビューです。非公開商品もテスト注文でき、お客様にはまだ Coming soon と表示されます。",draft:"非公開",view:"詳しく見る",listp:"通常価格",packWas:"個別購入時 最大",first:n=>"先着"+n+"件",left:n=>"残り"+n+"件",menuT:"料金表",refT:"タイプ別の参考映像",menuAdd:"追加オプション",menuEtc:"別途お見積もり",vn:(a,b)=>(a&&b?"「~」の付いた項目と別途お見積もりの項目は":a?"「~」の付いた項目は":"別途お見積もりの項目は")+"、ご依頼の内容により金額が変わります。ご注文後のご相談で確定します。",folioT:"ポートフォリオ",stepK:{mix:[["ご相談","RIFより直接ご連絡し、曲とご希望の方向性をご一緒に決め、最終金額と日程を確定いたします。"],["着手金のお支払い・制作","着手金（50%）のお支払いを確認次第、ミックスを開始いたします。"]],illust:[["ご相談","RIFより直接ご連絡し、キャラクター資料とご希望の構図・雰囲気をご一緒に決め、金額が変わる項目と日程を確定いたします。"],["着手金のお支払い・制作","着手金（50%）のお支払いを確認次第、制作を開始いたします。"]],video:[["ご相談","RIFより直接ご連絡し、曲とご希望の演出をご一緒に決め、最終金額と日程を確定いたします。"],["着手金のお支払い・制作","着手金（50%）のお支払いを確認次第、映像制作を開始いたします。"]]},inc:"セット内容",team:"制作メンバー",teamNote:"担当を選べるパートは、作品を見てお選びください。",flow:"ご利用の流れ",roles:{song:"楽曲制作",mix:"ミックス",art:"イラスト",video:"映像",direct:"ディレクション"},pick:"この担当を選ぶ",picked:"選択中",folio:"ポートフォリオをすべて見る",play:"再生",payLater:"着手金（50%）はご相談で金額確定後、残金は納品後にお支払いいただきます。",payLaterP:"ローンチプロモーション商品は、ご相談で金額確定後に全額（100%）を先にお支払いいただきます。残金はございません。",stepsP:[["お支払い・制作","全額（100%）のお支払いを確認次第、ミックス・イラスト・映像の制作を開始いたします。国内は銀行振込、海外はPayPalにてお支払いいただけます。"],["納品","最終ファイルをお渡しいたします。追加でお支払いいただく金額はございません。"]],askPre:"ご注文前にご質問はありますか？",
  steps:[["ご注文","ご注文時のお支払いは不要です。お名前とご連絡先をご入力ください。"],["ディレクション","RIFより直接ご連絡し、曲と方向性をご一緒に決め、最終金額と日程を確定いたします。"],["着手金のお支払い・制作","着手金（販売価格の50%）のお支払いを確認次第、ミックス・イラスト・映像の制作を開始いたします。"],["納品・残金のお支払い","成果物をご確認のうえ残金をお支払いいただき次第、最終ファイルをお渡しいたします。国内は銀行振込、海外はPayPalにてお支払いいただけます。"]]});
Object.assign(T.en,{freeOverC:"+ ships free",fxN:(k,d)=>"US dollar amounts are estimates based on today's exchange rate (US$1 = ₩"+k+(d?", updated "+d:"")+"). Orders are billed in Korean won; payments from outside Korea are made in US dollars via PayPal, converted at the rate on the day of payment.",prev:"Preview for the CEO account only. You can place test orders for unpublished items; customers still see “Coming soon.”",draft:"Hidden",view:"See details",listp:"Regular price",packWas:"Bought separately: up to",first:n=>"First "+n+" orders",left:n=>n+" left",menuT:"Price list",refT:"Reference videos by type",menuAdd:"Add-ons",menuEtc:"Quoted separately",vn:(a,b)=>(a&&b?"Items marked ~ and items quoted separately":a?"Items marked ~":"Items quoted separately")+" depend on the request. The final amount is confirmed in the consultation after you order.",folioT:"Portfolio",stepK:{mix:[["Consultation","RIF contacts you directly to agree on the song and direction, and to confirm the final price and schedule."],["Deposit and production","Mixing begins once the 50% deposit is received."]],illust:[["Consultation","RIF contacts you directly to agree on character references, framing and mood, and to confirm any variable pricing and the schedule."],["Deposit and production","Work begins once the 50% deposit is received."]],video:[["Consultation","RIF contacts you directly to agree on the song and visual direction, and to confirm the final price and schedule."],["Deposit and production","Video production begins once the 50% deposit is received."]]},inc:"What's included",team:"Who makes it",teamNote:"Where you have a choice, look through their work and pick your creator.",flow:"How it works",roles:{song:"Song production",mix:"Mixing",art:"Illustration",video:"Video",direct:"Directing"},pick:"Choose this creator",picked:"Selected",folio:"See full portfolio",play:"Play",payLater:"A 50% deposit is due once the price is confirmed; the balance is due upon delivery.",payLaterP:"Launch promotion items are paid in full (100%) once the price is confirmed; there is no balance payment.",stepsP:[["Payment and production","Production of the mix, illustration and video begins once payment in full (100%) is received. Payment is by bank transfer in Korea or PayPal from abroad."],["Delivery","We deliver the final files. There is nothing further to pay."]],askPre:"Questions before you order?",
  steps:[["Order","No payment is required when you order. Please provide your name and contact details."],["Directing","RIF contacts you directly to agree on the song and direction, and to confirm the final price and schedule."],["Deposit and production","Production of the mix, illustration and video begins once the 50% deposit is received."],["Delivery and balance","After you review the work and pay the balance, we deliver the final files. Payment is by bank transfer in Korea or PayPal from abroad."]]});
const lng=()=>{try{const v=localStorage.getItem("rif-lang");if(v==="ja"||v==="en")return v}catch(_){}return "ko"};
let L=lng(),t=T[L];
/* 주문 전 확인 · 취소(킬피) · AI · 이용 범위 요약 — 전체 규정은 /terms/ */
const POL={
ko:{mustT:"주문 전 확인 사항",all:"→ 이용 안내 · 취소 · 환불 규정 전문 보기",st:{mix:["데모 · 가이드","편곡 · 믹스 1차본"],illust:["러프","선화"],video:["구성안(콘티)","1차 편집본"]},
  pay:"상담으로 금액이 확정되면 착수금(판매가의 50%)을 결제하시고, 잔금은 납품 후 결제하시면 됩니다. 최종 파일은 잔금 결제 확인 후 전달해 드립니다.",
  cancel:(a,b)=>"취소: 작업 착수 전에는 착수금을 전액 환불해 드립니다. 착수 후에는 "+a+" 전달 후 판매가의 30%, "+b+" 전달 후 60%, 최종 전달 후 100%를 취소 수수료로 공제하고 나머지를 환불해 드립니다.",
  cancelP:"취소: 작업 착수 전에는 착수금을 전액 환불해 드립니다. 착수 후에는 파트별로 취소 수수료를 산정해 합산 공제합니다. 일러스트 · 영상 파트는 1단계 결과물 전달 후 30%, 2단계 후 60%, 최종 전달 후 100%이며, 믹싱 파트는 튠 작업 단계 50%, 믹싱 데모 수령 단계 80%, 믹싱 컨펌 단계 95%, 마스터링 작업 돌입 후 100%입니다.",
  cancelMix:"취소: 작업 착수 전에는 착수금을 전액 환불해 드립니다. 착수 후에는 튠 작업 단계 50%, 믹싱 데모 수령 단계 80%, 믹싱 컨펌 단계 95%를 공제하고 잔액을 환불해 드리며, 마스터링 작업에 들어간 뒤에는 환불되지 않습니다.",
  cancelSong:"취소: 작업 착수 전에는 착수금을 전액 환불해 드립니다. 착수 후에는 첫 작곡 데모 전달 단계 20%, 전곡 제작 단계(1차 데모 이후) 40%, 보컬 녹음 완료 단계 60%, 믹싱 데모 수령 단계 85%, 믹싱 컨펌 단계 95%를 공제하고 잔액을 환불해 드리며, 마스터링 작업에 들어간 뒤에는 환불되지 않습니다.",
  revMix:"무상 수정: 튠 3회, 믹싱 3회, 마스터링 1회. 횟수를 넘는 수정은 3만 원부터이며 작업 전에 협의하여 정합니다.",
  revSong:"무상 수정: 작곡 2회, 튠 3회, 믹싱 3회, 마스터링 1회. 횟수를 넘는 수정은 3만 원부터이며 작업 전에 협의하여 정합니다.",
  snd:"보컬 섭외비, 스튜디오 대관료 등 이미 지출된 실비는 단계와 관계없이 따로 공제됩니다. 취소된 작업의 결과물은 작업자에게 권리가 있으며 사용하실 수 없습니다.",
  rev:"상품별 기본 수정 횟수 내에서는 무료로 수정해 드립니다. 범위를 벗어나는 요청은 추가 비용이 발생합니다.",
  ai:"모든 결과물은 사람이 직접 제작합니다. 결과물은 AI 학습 및 생성형 AI 입력에 사용하실 수 없습니다.",
  use:"유튜브 · 방송 · SNS 등 고객 활동에서의 상업적 이용이 포함됩니다. 판매용 굿즈 제작 및 저작권 양도는 별도 옵션입니다. 결과물은 대금을 모두 결제하신 때부터 이용하실 수 있으며, 공개하실 때에는 창작자 크레딧을 표시해 주셔야 합니다.",
  lim:"런칭 한정 수량 상품입니다. 취소된 수량은 다시 판매됩니다.",
  payP:"런칭 프로모션 상품은 상담으로 금액이 확정되면 전액(100%)을 먼저 결제하십니다. 잔금은 없으며, 최종 파일은 납품 시 전달해 드립니다.",
  cancelPP:"취소: 작업 착수 전에는 결제하신 금액을 전액 환불해 드립니다. 착수 후에는 파트별 취소 수수료를 합산 공제하고 나머지를 환불해 드립니다. 일러스트 · 영상 파트는 1단계 결과물 전달 후 30%, 2단계 후 60%, 최종 전달 후 100%이며, 믹싱 파트는 튠 작업 단계 50%, 믹싱 데모 수령 단계 80%, 믹싱 컨펌 단계 95%, 마스터링 작업 돌입 후 100%입니다.",
  pub:"런칭 프로모션 작품은 최종 납품일부터 3개월 이내에 공개하시는 것을 원칙으로 합니다. 일정상 어려우신 경우 미리 알려 주시기 바랍니다.",
  g1:"수령일로부터 7일 이내에 교환 · 반품을 신청하실 수 있습니다. 단순 변심의 경우 왕복 배송비는 고객 부담입니다.",g2:"불량 · 오배송 상품은 배송비 없이 교환 또는 환불해 드립니다.",
  agreeC:"맞춤 제작 상품은 작업 착수 후 진행 단계별 취소 수수료가 적용되며(청약철회 제한), 결과물을 공개할 때 창작자 크레딧을 표시하고 결과물을 AI 학습에 사용하지 않는 것에 동의합니다. (필수)",read:"규정 보기"},
ja:{mustT:"ご注文前の確認事項",all:"→ ご利用案内・キャンセル・返金規定（全文）",st:{mix:["デモ・ガイド","編曲・ミックス初稿"],illust:["ラフ","線画"],video:["構成案（絵コンテ）","初回編集版"]},
  pay:"ご相談で金額が確定しましたら着手金（販売価格の50%）を、納品後に残金をお支払いいただきます。最終ファイルは残金のお支払い確認後にお渡しいたします。",
  cancel:(a,b)=>"キャンセル：制作着手前は着手金を全額返金いたします。着手後は、"+a+"の納品後は販売価格の30%、"+b+"の納品後は60%、最終納品後は100%をキャンセル料として差し引き、残額を返金いたします。",
  cancelP:"キャンセル：制作着手前は着手金を全額返金いたします。着手後は、パートごとにキャンセル料を算定し、合算して差し引きます。イラスト・映像パートは第1段階の納品後30%、第2段階の後60%、最終納品後100%、ミックスパートはピッチ補正作業の段階50%、ミックスデモお渡しの段階80%、ミックス確定の段階95%、マスタリング作業開始後100%です。",
  cancelMix:"キャンセル：制作着手前は着手金を全額返金いたします。着手後は、ピッチ補正作業の段階で50%、ミックスデモお渡しの段階で80%、ミックス確定の段階で95%を差し引いて残額を返金し、マスタリング作業に入った後は返金できません。",
  cancelSong:"キャンセル：制作着手前は着手金を全額返金いたします。着手後は、最初の作曲デモお渡しの段階で20%、フル制作の段階（初回デモ以降）で40%、ボーカル録音完了の段階で60%、ミックスデモお渡しの段階で85%、ミックス確定の段階で95%を差し引いて残額を返金し、マスタリング作業に入った後は返金できません。",
  revMix:"無料修正：ピッチ補正3回、ミックス3回、マスタリング1回。回数を超える修正は30,000ウォンからで、作業前にご相談のうえ決定いたします。",
  revSong:"無料修正：作曲2回、ピッチ補正3回、ミックス3回、マスタリング1回。回数を超える修正は30,000ウォンからで、作業前にご相談のうえ決定いたします。",
  snd:"ボーカルの手配費、スタジオ利用料など、すでに支出した実費は段階にかかわらず別途差し引きます。キャンセルされた制作物の権利は制作者にあり、ご利用いただけません。",
  rev:"商品ごとの基本修正回数の範囲内は無料で修正いたします。範囲を超えるご依頼には追加料金が発生いたします。",
  ai:"すべての成果物は人の手で制作しております。成果物をAIの学習および生成AIへの入力に使用することはできません。",
  use:"YouTube・放送・SNSなど、お客様の活動における商用利用を含みます。販売用グッズの制作および著作権の譲渡は別オプションです。成果物は代金を全額お支払いいただいた時点からご利用いただけます。公開される際は、制作者のクレジットを表記していただく必要がございます。",
  lim:"ローンチ限定数量の商品です。キャンセル分は再販売いたします。",
  payP:"ローンチプロモーション商品は、ご相談で金額が確定した後、全額（100%）を先にお支払いいただきます。残金はなく、元データは最終納品時にあわせてお渡しします。",
  cancelPP:"キャンセル：制作着手前はお支払い金額を全額返金いたします。着手後はパートごとのキャンセル料を合算して差し引き、残額を返金いたします。イラスト・映像パートは第1段階の成果物お渡し後30%、第2段階後60%、最終納品後100%、ミックスパートはピッチ補正作業の段階50%、ミックスデモお渡しの段階80%、ミックス確定の段階95%、マスタリング作業開始後100%です。",
  pub:"ローンチプロモーションの作品は、最終納品日から3か月以内に公開していただくことを原則としております。ご都合が難しい場合は、事前にお知らせください。",
  g1:"受け取り日から7日以内に交換・返品をお申し込みいただけます。お客様のご都合による場合、往復送料はお客様のご負担となります。",g2:"不良品・誤配送の場合は、送料無料で交換または返金いたします。",
  agreeC:"オーダーメイド商品は制作着手後に段階ごとのキャンセル料が適用されること（申込みの撤回の制限）、成果物の公開時に制作者のクレジットを表記すること、および成果物をAIの学習に使用しないことに同意いたします。（必須）",read:"規定を見る"},
en:{mustT:"Before you order",all:"→ Full Terms, Cancellations & Refunds",st:{mix:["demo / guide","first arrangement / mix"],illust:["rough sketch","line art"],video:["storyboard","first edit"]},
  pay:"A 50% deposit is due once the price is confirmed in consultation, and the balance is due upon delivery. Final files are released after the balance is received.",
  cancel:(a,b)=>"Cancellation: the deposit is refunded in full before work begins. Thereafter, a cancellation fee of 30% of the price applies after the "+a+" is delivered, 60% after the "+b+", and 100% after final delivery; any remainder is refunded.",
  cancelP:"Cancellation: the deposit is refunded in full before work begins. Thereafter, a fee is calculated for each part and deducted in total. Illustration and video: 30% after the first stage, 60% after the second, 100% after final delivery. Mixing: 50% at the tuning stage, 80% once the mix demo has been received, 95% once the mix is confirmed, 100% once mastering has begun.",
  cancelMix:"Cancellation: the deposit is refunded in full before work begins. After that, 50% of the price is deducted at the tuning stage, 80% once the mix demo has been received, and 95% once the mix is confirmed, and the remainder is refunded. No refund is available once mastering has begun.",
  cancelSong:"Cancellation: the deposit is refunded in full before work begins. After that, 20% of the price is deducted once the first composition demo is delivered, 40% during full-song production (after the first demo), 60% once vocal recording is complete, 85% once the mix demo has been received, and 95% once the mix is confirmed, and the remainder is refunded. No refund is available once mastering has begun.",
  revMix:"Free revisions: tuning 3, mixing 3, mastering 1. Further revisions start at ₩30,000 and are agreed before the work.",
  revSong:"Free revisions: composition 2, tuning 3, mixing 3, mastering 1. Further revisions start at ₩30,000 and are agreed before the work.",
  snd:"Costs already spent, such as vocalist fees and studio rental, are deducted separately regardless of stage. Rights in work from a cancelled order remain with the creator, and the work may not be used.",
  rev:"Revisions within the included number are free of charge. Requests beyond the agreed scope incur additional fees.",
  ai:"All work is created by people. The work may not be used to train AI or as input to generative AI.",
  use:"Includes commercial use in your own activities (YouTube, broadcasts, social media). Merchandise for sale and copyright transfer are available as separate options. Your right to use the work begins once the price has been paid in full, and the creator must be credited when the work is published.",
  lim:"Limited launch quantity. Cancelled orders are returned to stock.",
  payP:"Launch promotion items are paid in full (100%) in advance once the price is confirmed. There is no balance payment, and the final files are delivered on completion.",
  cancelPP:"Cancellation: full refund of the amount paid before work begins. After that, a cancellation fee is calculated per part and the remainder is refunded. Illustration and video: 30% after the first-stage deliverable, 60% after the second, 100% after final delivery. Mixing: 50% at the tuning stage, 80% once the mix demo has been received, 95% once the mix is confirmed, 100% once mastering has begun.",
  pub:"Works made under the launch promotion are, as a rule, to be published within three months of final delivery. If that timing is difficult, please let us know in advance.",
  g1:"Exchanges and returns may be requested within 7 days of receipt. For returns due to a change of mind, round-trip shipping is at the customer's expense.",g2:"Defective or incorrect items are exchanged or refunded at no shipping cost.",
  agreeC:"I agree that stage-based cancellation fees apply once production of custom work begins (withdrawal is limited), that I will credit the creator when publishing the work, and that I will not use the work to train AI. (Required)",read:"View terms"}};
const polOf=p=>{const q=POL[L]||POL.ko,pk=p.pack||{};if(p.kind==="goods")return [q.g1,q.g2];
  /* 음악(소리공방)은 상품마다 단계가 달라요: 믹싱 상품 = 믹싱 패키지, Original(곡 제작) = 곡 판매 올인원 패키지 (스토어 규정 제4조) */
  const song=p.kind==="plan"&&/original/i.test(p.name_en||p.name||""),mix=p.kind==="mix",st=song||mix?null:q.st[p.kind];
  if(song||mix)return [q.pay,song?q.cancelSong:q.cancelMix,song?q.revSong:q.revMix,q.snd,q.ai,q.use];
  return [pk.limit?q.payP:q.pay,st?q.cancel(st[0],st[1]):pk.limit?q.cancelPP:q.cancelP,q.rev,q.ai,q.use,...(pk.limit?[q.lim,q.pub]:[])]};

const won=n=>"₩"+Number(n||0).toLocaleString("ko-KR");
/* 일본어 화면은 엔, 영어 화면은 미국 달러로 바꿔서 보여요. 기준 금액은 언제나 원화이고, 환율은 서버가 매일 받아 store_settings 에 넣어 둬요
   (usd_rate · jpy_rate = 1달러 · 1엔이 몇 원인지). 달러는 PayPal 결제(paypal-pay)와 같은 식(센트 올림)이라 화면 금액과 결제 금액이 같아요.
   환율을 읽지 못하면 원화 그대로 보여요 */
const fxOf=()=>L==="ja"?Number(S.jpy_rate)||0:L==="en"?Number(S.usd_rate)||0:0;
const cur=n=>{const r=fxOf(),v=Number(n||0);if(!r)return won(v);
  if(L==="ja"){const y=v/r;return "¥"+(y>=100?Math.round(y/10)*10:Math.round(y)).toLocaleString("ja-JP")}
  return "US$"+(Math.ceil(v/r*100)/100).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})};
/* 해외 판매가: 해외에서 들어온 주문에는 원화 판매가에 가산율(store_settings.ovs_markup, %)을 더해 100원 단위로 올린 금액을 써요.
   접속 나라를 알면 한국이 아닌 곳, 모르면 화면 언어가 일본어 · 영어일 때 해외로 봐요. 서버(store_order · store_ovs · store_ovs_price)도
   같은 규칙으로 다시 계산해서 화면 금액과 주문 금액이 같아요. 불러온 상품(P0)은 그대로 두고, 화면에 쓰는 상품(P)에만 해외 판매가를 넣어요.
   주문이 접수된 뒤의 금액(합계 · 착수금 · 받을 금액)은 이미 해외 판매가라서 다시 올리지 않아요 */
let P0=[],CC="",OVS=false;
const ovsOf=cc=>cc?cc!=="KR":L!=="ko";
const ovM=()=>Math.round((Number(S.ovs_markup)||0)*10);
const ov=n=>{const m=ovM(),v=Number(n)||0;return OVS&&m>0&&v>0?Math.ceil(v*(1000+m)/100000)*100:n};
const ovP=p=>{const o={...p,price:ov(p.price),sale_price:p.sale_price==null?p.sale_price:ov(p.sale_price),options:(p.options||[]).map(x=>x&&x.add?{...x,add:Object.fromEntries(Object.entries(x.add).map(([k,v])=>[k,ov(v)]))}:x)};
  if(p.pack&&p.pack.cap)o.pack={...p.pack,cap:Object.fromEntries(Object.entries(p.pack.cap).map(([k,m])=>[k,Object.fromEntries(Object.entries(m||{}).map(([a,b])=>[a,ov(b)]))]))};return o};
const setRegion=cc=>{CC=cc||"";OVS=ovsOf(CC);P=OVS&&ovM()>0?P0.map(ovP):P0};
Object.assign(T.ko,{ovN:"해외에서 주문하시는 경우 해외 판매가가 적용됩니다. 표시된 금액은 해외 거래에 드는 비용을 반영한 해외 판매가입니다.",repriced:"주문 지역이 확인되어 금액을 다시 계산했습니다. 금액을 확인하신 뒤 다시 주문해 주십시오."});
Object.assign(T.ja,{ovN:"海外からのご注文には海外販売価格が適用されます。表示金額は、海外取引にかかる費用を反映した海外販売価格です。",repriced:"ご注文地域が確認されたため、金額を再計算いたしました。金額をご確認のうえ、もう一度ご注文ください。"});
Object.assign(T.en,{ovN:"Orders from outside Korea are charged at our international prices. The amounts shown are international prices, which reflect the costs of cross-border transactions.",repriced:"Your order region has been confirmed and the prices were recalculated. Please check the amounts and place the order again."});
/* 합계처럼 실제로 청구되는 금액은 바꾼 금액 옆에 원화도 작게 함께 적어요 (el 의 자식 목록으로 돌려줘요) */
const bothK=(n,sfx="")=>fxOf()?[cur(n)+sfx+" ",el("small",{style:"font-size:max(11px,.62em);font-weight:500;color:var(--mut);white-space:nowrap",textContent:"("+won(n)+")"})]:[won(n)+sfx];
/* 엔 · 달러 금액이 보이는 화면 아래에 붙이는 환율 안내 */
const fxNote=st=>{const r=fxOf(),fx=!!(r&&t.fxN),on=OVS&&ovM()>0&&t.ovN?t.ovN:"";if(!fx&&!on)return [];const d=S.fx_at?new Date(S.fx_at):null,ds=d&&!isNaN(d)?d.toLocaleDateString(L==="ja"?"ja-JP":"en-US",{month:L==="ja"?"long":"short",day:"numeric"}):"";
  return [el("p",{className:"note",style:st||"margin:10px 0 0;font-size:12px;line-height:1.6",textContent:[on,fx?t.fxN(L==="ja"?Math.round(r*100).toLocaleString("ja-JP"):Math.round(r).toLocaleString("en-US"),ds):""].filter(Boolean).join(" ")})]};
const nm=p=>(L==="ja"&&p.name_ja)||(L==="en"&&p.name_en)||p.name;
/* 상품 소개글(일본어 · 영어 번역문) 안에 적힌 원화 금액 — 예: +50,000ウォン, +₩50,000 — 도 화면 통화로 바꿔 보여요 */
const fxTxt=s=>{if(!s||!fxOf())return s;const n=x=>cur(ov(Number(String(x).replace(/,/g,""))));
  return L==="ja"?s.replace(/([0-9][0-9,]{2,})\s?ウォン/g,(_,a)=>n(a)):s.replace(/₩\s?([0-9][0-9,]{2,})|KRW\s?([0-9][0-9,]{2,})|([0-9][0-9,]{2,})\s?(?:KRW|won)\b/g,(_,a,b,c)=>n(a||b||c))};
/* 한국어 소개글 안의 금액(예: +50,000원)도 해외 주문이면 해외 판매가로 */
const koTxt=s=>s&&OVS&&ovM()>0?String(s).replace(/([0-9][0-9,]{3,})\s?원/g,(x,a)=>{const v=Number(a.replace(/,/g,""));return v>0?ov(v).toLocaleString("ko-KR")+"원":x}):s;
const dt=p=>(L==="ja"&&fxTxt(p.detail_ja))||(L==="en"&&fxTxt(p.detail_en))||koTxt(p.detail)||"";
const sm=p=>(L==="ja"&&fxTxt(p.summary_ja))||(L==="en"&&fxTxt(p.summary_en))||koTxt(p.summary)||"";
/* 옵션: 값마다 추가 금액(add), 일본어 · 영어 표기(ja/en). 주문에는 한국어 값을 보내고 금액은 서버에서 다시 계산해요 */
const oN=o=>(L!=="ko"&&o[L]&&o[L].name)||o.name,oV=(o,v)=>{const i=o.values.indexOf(v);return (L!=="ko"&&o[L]&&o[L].values&&o[L].values[i])||v};
const oAdd=(p,sel)=>(p.options||[]).reduce((a,o)=>a+Math.max(0,Number((o.add||{})[(sel||{})[o.name]])||0),0);
/* 금액이 '~부터'인 값: pack.vary = {옵션 이름:[값]}, 상한까지 정해져 있으면 pack.cap = {옵션 이름:{값:상한 금액}} */
const capOf=(p,o,v)=>Number((((p.pack||{}).cap||{})[o.name]||{})[v])||0;
const varyOf=(p,o,v)=>(((p.pack||{}).vary||{})[o.name]||[]).includes(v)||capOf(p,o,v)>0;
const varySel=(p,sel)=>(p.options||[]).some(o=>sel&&sel[o.name]&&varyOf(p,o,sel[o.name]));
const oTxt=(p,sel)=>(p.options||[]).filter(o=>sel&&sel[o.name]).map(o=>oN(o)+": "+oV(o,sel[o.name])).join(" · ");
/* 세일: 할인가가 있고 세일 기간(시작~종료) 안일 때만 할인가를 받아요. 서버(store_unit)도 같은 규칙으로 계산해요 */
/* 팬 회원 로그인은 직원(인트라넷) 로그인과 저장소를 따로 써요. 스토어에서 로그인·로그아웃해도 인트라넷에는 영향이 없고, 그 반대도 같아요 */
const fdb=supabase.createClient(RIF.URL,RIF.KEY,{auth:{storageKey:"rif-fan",detectSessionInUrl:true,persistSession:true,autoRefreshToken:true}});
let ME=null;/* 로그인한 회원 (fan_me 결과). 없으면 비회원 */
/* 회원 기능(가입 · 로그인 · 적립금 · 마이페이지) 사용 여부 — 지금은 꺼 두고 비회원 주문만 받아요. 다시 켜려면 true */
const MEMBERS=false;
const saleWin=p=>p.sale_price!=null&&p.sale_price<p.price&&(!p.sale_from||Date.now()>=Date.parse(p.sale_from))&&(!p.sale_until||Date.now()<Date.parse(p.sale_until));
const saleOn=p=>saleWin(p)&&(!p.sale_members||!!ME),memberDeal=p=>!ME&&!!p.sale_members&&saleWin(p);
const unit=p=>saleOn(p)?p.sale_price:p.price;
const SX={ko:{until:d=>d+"까지",left:n=>n<=0?"오늘 마감":"D-"+n,cp:"쿠폰 코드",cpGo:"적용",cpOff:"쿠폰 할인",cpX:"빼기",
  ce:{"bad coupon":"쿠폰 코드를 확인해 주십시오.","coupon expired":"사용 기간이 아닌 쿠폰입니다.","coupon used up":"선착순이 마감된 쿠폰입니다.","coupon not for these items":"이 상품에는 사용할 수 없는 쿠폰입니다.","coupon min":"주문 금액이 쿠폰 최소 사용 금액보다 적습니다.","coupon members only":"회원 전용 쿠폰입니다. 로그인 후 사용해 주십시오."}},
 ja:{until:d=>d+"まで",left:n=>n<=0?"本日終了":"あと"+n+"日",cp:"クーポンコード",cpGo:"適用",cpOff:"クーポン割引",cpX:"外す",
  ce:{"bad coupon":"クーポンコードをご確認ください。","coupon expired":"ご利用期間外のクーポンです。","coupon used up":"先着分が終了したクーポンです。","coupon not for these items":"この商品には使えないクーポンです。","coupon min":"ご注文金額がクーポンの最低金額に届いていません。","coupon members only":"会員限定のクーポンです。ログインしてご利用ください。"}},
 en:{until:d=>"Until "+d,left:n=>n<=0?"Ends today":n+(n===1?" day left":" days left"),cp:"Coupon code",cpGo:"Apply",cpOff:"Coupon",cpX:"Remove",
  ce:{"bad coupon":"Please check the coupon code.","coupon expired":"This coupon isn't valid right now.","coupon used up":"This coupon has been fully claimed.","coupon not for these items":"This coupon can't be used for these items.","coupon min":"Your order is below this coupon's minimum.","coupon members only":"This coupon is for members. Please log in to use it."}}};
const sx=()=>SX[L]||SX.ko;
/* 세일 안내 한 줄: 라벨(예: 런칭 특가) · 종료일 · 남은 날 */
const saleNote=p=>{if(memberDeal(p))return el("small",{className:"ssale",textContent:ax().mprice(cur(p.sale_price))});if(!saleOn(p))return null;const lb=p.sale_label?(typeof p.sale_label==="string"?p.sale_label:(p.sale_label[L]||p.sale_label.ko||"")):"",parts=[];if(p.sale_members)parts.push(ax().monly);if(lb)parts.push(lb);
  if(p.sale_until){const d=new Date(p.sale_until),n=Math.floor((d-Date.now())/864e5);parts.push(sx().until(d.toLocaleDateString(L==="ko"?"ko-KR":L==="ja"?"ja-JP":"en-US",{month:"numeric",day:"numeric"})),sx().left(n))}
  return parts.length?el("small",{className:"ssale",textContent:parts.join(" · ")}):null};
document.head.append(Object.assign(document.createElement("style"),{textContent:".sct{border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:inherit}.sct legend{font-size:13px;color:var(--mut);margin-bottom:6px;padding:0}.pkmust{margin:0 0 8px;padding-left:20px;line-height:1.7;font-size:14px}.pkmust li{margin:3px 0}.ssale{display:inline-block;margin-top:4px;padding:2px 9px;border-radius:99px;background:color-mix(in srgb,var(--ac) 16%,transparent);color:var(--ac);font-size:12px;font-weight:700;letter-spacing:0}.spr .ssale{flex-basis:100%;width:max-content}.scp{display:flex;gap:8px;align-items:center}.scp input{flex:1;min-width:0;text-transform:uppercase}.scp .btn{white-space:nowrap}.srow.off span,.srow.off b{color:var(--ac)}.sacct .stabs{display:flex;gap:6px;margin:14px 0}.sacct .stabs button{flex:1;padding:9px 6px;border:1px solid #7776;border-radius:99px;background:none;color:var(--fg);font:inherit;font-size:13px;cursor:pointer}.sacct .stabs button[aria-pressed=true]{background:var(--ac);border-color:var(--ac);color:#fff}.sptbox{display:flex;justify-content:space-between;align-items:baseline;padding:14px 16px;border-radius:14px;background:color-mix(in srgb,var(--ac) 12%,transparent)}.sptbox b{font-size:22px;font-variant-numeric:tabular-nums}.sptl{list-style:none;margin:0;padding:0}.sptl li{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #7773;font-size:14px}.sptl small{display:block;color:var(--mut);font-size:12px}.sptl b.m{color:var(--mut)}.slinks{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:13px}.slinks button{background:none;border:0;color:var(--mut);font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}.sagree2{display:flex!important;flex-direction:row!important;gap:8px;align-items:flex-start;font-size:13px}.sagree2 input{width:auto!important;margin-top:3px}.spriv{font-size:12px;color:var(--mut);white-space:pre-line}.soauth{display:flex;flex-direction:column;gap:8px}.sor{text-align:center;color:var(--mut);font-size:12px}.saddrb{display:flex;flex-direction:column;gap:8px}.saddrb input{width:100%;padding:11px 14px;border:1px solid #7776;border-radius:12px;background:var(--bg);color:var(--fg);font:inherit;font-size:14px}.saddrb .scp input{flex:1}"}));
const lines=s=>String(s||"").split("\n").flatMap((x,i)=>i?[el("br"),document.createTextNode(x)]:[document.createTextNode(x)]);
const KEY="rif-cart";
const getCart=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(v)?v:[]}catch(_){return []}};
const setCart=c=>{try{localStorage.setItem(KEY,JSON.stringify(c))}catch(_){}cartBadge()};
let P=[],S={},tab=null,PREV=false,IT={};

/* 화면 뼈대 */
const bar=el("div",{className:"tabs"}),grid=el("div",{className:"sgrid"}),note=el("p",{className:"snote",hidden:true});
const cartBtn=el("button",{type:"button",className:"scart",ariaLabel:"cart"},[el("span",{className:"sci"}),el("b",{className:"scn",textContent:"0"})]);
const lookBtn=el("button",{type:"button",className:"slook"});
const acctBtn=el("button",{type:"button",className:"slook"});
const tools=el("div",{className:"stools"},[...(MEMBERS?[acctBtn]:[]),lookBtn,cartBtn]);
const biz=el("dl",{className:"sbiz",hidden:true}),prev=el("p",{className:"sprev",hidden:true}),fxw=el("div",{className:"sfxw"});
root.replaceChildren(prev,el("div",{className:"stop"},[bar,tools]),note,grid,fxw,biz);
const sheet=el("div",{className:"smod",hidden:true,role:"dialog",ariaModal:"true"}),panel=el("div",{className:"spanel"});sheet.append(panel);document.body.append(sheet);
const toast=el("div",{className:"stoast",role:"status",hidden:true});document.body.append(toast);
/* 작품 사진 크게 보기 */
const lb=el("div",{className:"pklb",hidden:true});document.body.append(lb);lb.onclick=()=>{lb.hidden=true;lb.replaceChildren()};
const zoom=u=>{lb.replaceChildren(el("img",{src:u,alt:""}));lb.hidden=false};
let tt=0;const say=m=>{toast.textContent=m;toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toast.hidden=true,2200)};
let lastFocus=null;
function open(kind,...a){if(kind!=="check"&&kind!=="done")DIRECT=null;lastFocus=document.activeElement;panel.className="spanel "+kind;panel.replaceChildren();sheet.hidden=false;document.documentElement.classList.add("snoscroll");
  ({detail:drawDetail,cart:drawCart,check:drawCheck,done:drawDone,look:drawLook,acct:drawAcct,cancel:drawCancel})[kind](...a);
  const f=panel.querySelector("button,select,input");if(f)f.focus({preventScroll:true})}
function close(){DIRECT=null;sheet.hidden=true;panel.replaceChildren();/* 재생 중인 영상 · 음원도 같이 멈춰요 */document.documentElement.classList.remove("snoscroll");if(/[?&]p=/.test(location.search))history.replaceState(null,"",location.pathname+location.hash);if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true})}
sheet.onclick=e=>{if(e.target===sheet)close()};document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(!lb.hidden)lb.click();else if(!sheet.hidden)close()});
const xBtn=()=>{const b=el("button",{type:"button",className:"sx",textContent:"×",ariaLabel:"close"});b.onclick=close;return b};
const priceEl=p=>{const u=unit(p),off=saleOn(p),sn=saleNote(p);return el("div",{className:"spr"},[...(off?[el("em",{textContent:Math.round((1-p.sale_price/p.price)*100)+"%"}),el("s",{textContent:cur(p.price)})]:[]),el("b",{textContent:cur(u)+((p.options||[]).some(o=>o.add&&Object.values(o.add).some(Number))?" ~":"")}),...(sn?[sn]:[])])};
function cartBadge(){const n=getCart().reduce((a,c)=>a+c.qty,0);cartBtn.querySelector(".scn").textContent=String(n);cartBtn.classList.toggle("has",n>0);cartBtn.setAttribute("aria-label",t.cart+" "+n)}
function labels(){const nk=ME&&(ME.nick||ax().my);acctBtn.textContent=ME?(nk.length>12?nk.slice(0,11)+"…":nk):ax().joinLogin;lookBtn.textContent=t.look;cartBtn.title=t.cart;cartBadge()}

/* 목록 */
function draw(){
  /* 분류는 항상 다섯 개를 보여 줘요. 굿즈만 배송이 있고 나머지는 작업 의뢰 */
  const kinds=["plan","mix","illust","video","goods"],hk=location.hash.slice(1);if(!kinds.includes(tab))tab=kinds.includes(hk)?hk:(kinds.find(k=>P.some(p=>p.kind===k))||"plan");
  bar.replaceChildren(...kinds.map(k=>{const b=el("button",{type:"button",className:"tab"+(k===tab?" on":""),textContent:t[k]});b.onclick=()=>{tab=k;history.replaceState(null,"","#"+k);draw()};return b}));
  prev.hidden=!PREV;prev.textContent=t.prev;fxw.replaceChildren(...fxNote("margin:26px 0 0;font-size:12px;line-height:1.6"));
  note.hidden=!!S.open||!P.some(p=>p.buy_mode==="order"&&p.status!=="draft");note.textContent=t.closed;
  const its=P.filter(p=>p.kind===tab);grid.replaceChildren();grid.className="sgrid"+(tab!=="goods"?" plans":"");
  if(!its.length){grid.append(el("p",{className:"empty",textContent:t.soon}));return}
  its.forEach(p=>{const img=(p.images||[])[0],so=p.status==="soldout";
    const c=isPack(p)?packCard(p):el("a",{className:"scard"+(so?" so":""),href:"?p="+p.id},[el("div",{className:"sth"},[img?el("img",{src:img,alt:"",loading:"lazy"}):el("span",{className:"sno",textContent:"RIF"}),...(so?[el("span",{className:"sbadge",textContent:t.soldout})]:[]),...(p.status==="draft"?[el("span",{className:"pkd",textContent:t.draft})]:[])]),
      el("div",{className:"sinfo"},[el("h3",{textContent:nm(p)}),...(sm(p)&&tab!=="goods"?[el("p",{className:"ssum",textContent:sm(p)})]:[]),priceEl(p)])]);
    c.onclick=e=>{if(e.metaKey||e.ctrlKey)return;e.preventDefault();history.replaceState(null,"","?p="+p.id+location.hash);open("detail",p)};grid.append(c)});
  /* 사업자 정보 (어드민에서 채우면 보여요) */
  const B=S.biz||{},BL={ko:["상호","대표","사업자등록번호","통신판매업 신고","주소","연락처"],ja:["商号","代表者","事業者登録番号","通信販売業申告","所在地","連絡先"],en:["Business name","Representative","Business registration no.","Mail-order business report","Address","Contact"]}[L]||[],rows=[[BL[0],B.name],[BL[1],B.ceo],[BL[2],B.reg],[BL[3],B.mail_order],[BL[4],B.addr],[BL[5],B.contact]].filter(r=>r[1]);
  biz.hidden=!rows.length;biz.replaceChildren(...rows.flatMap(([k,v])=>[el("dt",{textContent:k}),el("dd",{textContent:v})]))}

/* 구매 조작부: 옵션 · 수량 · 합계 · 버튼 (일반 상세와 패키지 상세가 같이 써요) */
function buyUI(p){
  const sels=(p.options||[]).map(o=>{const s=el("select",{},[el("option",{value:"",textContent:L==="en"?"Select: "+oN(o):L==="ja"?oN(o)+"を選択":oN(o)+" "+t.choose}),...o.values.map(v=>{const a=Number((o.add||{})[v])||0;return el("option",{value:v,textContent:oV(o,v)+(a?" (+"+cur(a)+(varyOf(p,o,v)?"~":"")+")":"")})})]);s.dataset.n=o.name;s.setAttribute("aria-label",oN(o));return s});
  const picked=()=>{const o={};sels.forEach(s=>{if(s.value)o[s.dataset.n]=s.value});return o};
  let q=1;const qv=el("output",{textContent:"1"}),minus=el("button",{type:"button",textContent:"−",ariaLabel:"-"}),plus=el("button",{type:"button",textContent:"+",ariaLabel:"+"});
  const lim=Math.max(1,Math.min(p.max_qty||10,p.stock==null?999:p.stock));
  const sum=el("b",{className:"stot"});const upd=()=>{qv.textContent=String(q);sum.textContent=cur((unit(p)+oAdd(p,picked()))*q)+(varySel(p,picked())?"~":"");minus.disabled=q<=1;plus.disabled=q>=lim};
  /* 옵션의 only = {다른 옵션 이름:[값]}: 그 값이 골라졌을 때만 보이고 고를 수 있어요. 아니면 추가 금액이 없는 값으로 두고 숨겨요 (서버 store_order 도 같은 조건을 확인해요) */
  const lock=()=>(p.options||[]).forEach((o,i)=>{if(!o.only)return;const ok=Object.entries(o.only).every(([k,vs])=>{const s=sels.find(x=>x.dataset.n===k);return !!s&&(vs||[]).includes(s.value)}),s=sels[i],zero=o.values.find(v=>!(Number((o.add||{})[v])||0))||o.values[0];s.disabled=!ok;s.hidden=!ok;if(!ok&&s.value!==zero)s.value=zero});
  sels.forEach(s=>s.addEventListener("change",lock));lock();
  minus.onclick=()=>{q=Math.max(1,q-1);upd()};plus.onclick=()=>{q=Math.min(lim,q+1);upd()};sels.forEach(s=>s.addEventListener("change",upd));upd();
  const opts=()=>{const o={};for(const s of sels){if(!s.value){s.focus();say(t.opt);return null}o[s.dataset.n]=s.value}return o};
  const so=p.status==="soldout",acts=el("div",{className:"sacts"}),live=(!!S.open&&p.status==="sale")||(PREV&&p.status==="draft");let buy=null;
  if(so)acts.append(el("button",{type:"button",className:"btn",disabled:true,textContent:t.soldout}));
  else if(p.buy_mode==="link"&&p.buy_url)acts.append(el("a",{className:"btn",href:p.buy_url,target:"_blank",rel:"noopener",textContent:t.ext+" ↗"}));
  else if(p.buy_mode==="inquiry")acts.append(el("a",{className:"btn",href:"../contact/",textContent:t.ask}));
  else{const a=el("button",{type:"button",className:"btn ghost",textContent:t.add}),b=el("button",{type:"button",className:"btn",textContent:t.buy});
    a.disabled=b.disabled=!live;
    const put=()=>{const o=opts();if(!o)return false;const c=getCart(),k=p.id+"|"+JSON.stringify(o),hit=c.find(x=>x.k===k);if(hit)hit.qty=Math.min(lim,hit.qty+q);else c.push({k,id:p.id,opts:o,qty:q});setCart(c);return true};
    buy=()=>{const o=opts();if(!o)return;DIRECT={k:"direct",id:p.id,opts:o,qty:q};open("check")};a.onclick=()=>{if(put())say(t.added)};b.onclick=buy;acts.append(a,b)}
  return {sels,so,lim,acts,live,buy,canOrder:!so&&p.buy_mode==="order",
    qty:el("div",{className:"sqty"},[el("span",{textContent:t.qty}),el("div",{className:"sstep"},[minus,qv,plus])]),tot:el("div",{className:"srow"},[el("span",{textContent:t.total}),sum])}}

/* 상세 */
function drawDetail(p){
  if(isPack(p))return drawPack(p);
  const imgs=(p.images||[]).length?p.images:[null];
  const big=el("div",{className:"sbig"}),thumbs=el("div",{className:"sthumbs"});
  const show=i=>{big.replaceChildren(imgs[i]?el("img",{src:imgs[i],alt:nm(p)}):el("span",{className:"sno",textContent:"RIF"}));[...thumbs.children].forEach((b,j)=>b.classList.toggle("on",j===i))};
  if(imgs.length>1)imgs.forEach((u,i)=>{const b=el("button",{type:"button"},[el("img",{src:u,alt:"",loading:"lazy"})]);b.onclick=()=>show(i);thumbs.append(b)});
  const U=buyUI(p);
  const ship=p.kind==="goods"?el("p",{className:"sship",textContent:t.ship+" "+(S.ship_fee?cur(S.ship_fee):t.free)+(S.free_over?" · "+(fxOf()?cur(S.free_over)+t.freeOverC:L==="en"?won(S.free_over)+t.freeOver:Number(S.free_over).toLocaleString("ko-KR")+t.freeOver):"")}):el("p",{className:"sship",textContent:t.planNote});
  const buyBox=el("div",{className:"sbuy"},[el("p",{className:"tag",textContent:t[p.kind]}),el("h2",{textContent:nm(p)}),...(sm(p)?[el("p",{className:"ssum",textContent:sm(p)})]:[]),priceEl(p),ship,
    ...(U.canOrder?[...U.sels,U.qty,U.tot]:[]),U.acts,...fxNote()]);
  const more=el("div",{className:"smore"},[...(dt(p)?[el("h3",{textContent:t.detail}),el("p",{},lines(dt(p)))]:[]),...(S.policy?[el("details",{},[el("summary",{textContent:t.policy}),el("p",{},lines(S.policy))])]:[])]);
  panel.append(xBtn(),el("div",{className:"sdet"},[el("div",{className:"sgal"},[big,thumbs]),buyBox]),more);show(0)}

/* ── 패키지(플랜): 구성 · 만드는 사람들(포트폴리오) · 진행 순서 ──
   상품의 pack 칸(JSON)에 파트와 담당을 적어 두면, 담당의 채널에 올라온 작품을 가져와 보여 줘요.
   pack = {limit:한정 수량, tag:{ko,ja,en}, priceLabel:{ko,ja,en}, cover:["채널" 또는 "채널:몇 번째"], parts:[{key:"mix|art|video|direct", opt:"옵션 이름", who:[{name,en,page,sec,n,val,note}]}]} */
const isPack=p=>!!(p&&p.pack&&Array.isArray(p.pack.parts));
const tx=o=>o==null?"":typeof o==="string"?o:(o[L]||o.ko||"");
/* 담당이 한 명뿐인 단품(믹싱 · 일러스트 · 영상 한 사람 상품) */
const solo=pk=>pk.parts.length===1&&(pk.parts[0].who||[]).length===1;
const whoN=w=>(L!=="ko"&&w.en)||w.name;
const ytImg=id=>"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg";
const pct=p=>Math.round((1-p.sale_price/p.price)*100)+"%",isOff=p=>saleOn(p);
/* 담당의 작품 고르기: 최신 순. sec 를 여러 개 적으면 탭마다 번갈아 한 점씩, skip 에 적은 글자가 주소에 들어간 작품은 빼요 */
const samples=w=>{if(!w.page||w.n===0)return [];let a=(IT[w.page]||[]).filter(i=>!(w.skip||[]).some(k=>String(i.url).includes(k)));
  if(w.sec){const g=[].concat(w.sec).map(k=>a.filter(i=>i.section===k));a=[];for(let i=0;g.some(x=>x[i]);i++)g.forEach(x=>{if(x[i])a.push(x[i])})}
  return a.slice(0,w.n||4)};
/* 남은 자리: 한정 수량(pack.limit) 중 재고(stock)만큼 남았어요 */
const meter=p=>{const tot=p.pack.limit,left=p.stock;if(!tot||left==null)return null;const n=Math.max(0,Math.min(tot,left));
  return el("div",{className:"sleft"},[el("div",{className:"sdots",ariaHidden:"true"},Array.from({length:tot},(_,i)=>el("i",{className:i<tot-n?"x":""}))),el("span",{textContent:t.first(tot)+" · "+t.left(n)})])};
/* 카드 그림: cover 에 적은 것 3장 — 사진 주소, "yt:영상ID", "채널" 또는 "채널:몇 번째" */
const packVis=p=>{const out=[];(p.pack.cover||[]).forEach(c=>{c=String(c);if(c.startsWith("yt:")){out.push(ytImg(c.slice(3)));return}if(c.includes("/")){out.push(c);return}
    const [pg,ix]=c.split(":"),a=IT[pg]||[],im=a.filter(x=>x.kind==="image"),yt=a.filter(x=>x.kind==="youtube"),i=+ix||0;if(im[i])out.push(im[i].url);else if(yt[i])out.push(ytImg(yt[i].url))});
  return (out.length?out:(p.images||[])).slice(0,3)};
/* 그림이 없는 담당(음원만 있는 경우)은 이름과 파형으로 카드 그림을 대신해요 */
const nameTile=p=>{const w=((p.pack.parts[0]||{}).who||[])[0],nm0=w?whoN(w):"RIF",hs=[38,64,90,52,76,100,60,84,46,70,94,56,80,42,66,88,50,72,36];
  return el("div",{className:"pknm"},[el("small",{textContent:(T.en[p.kind]||"").toUpperCase()}),el("b",{textContent:nm0}),el("div",{className:"pkwv",ariaHidden:"true"},hs.map(h=>el("i",{style:"height:"+h+"%"})))])};
function packCard(p){const pk=p.pack,so=p.status==="soldout",vis=packVis(p),m=meter(p);
  return el("a",{className:"scard pkc"+(so?" so":""),href:"?p="+p.id},[
    el("div",{className:"pkv n"+vis.length},[...vis.map(u=>el("img",{src:u,alt:"",loading:"lazy",decoding:"async"})),...(vis.length?[]:[nameTile(p)]),...(so?[el("span",{className:"sbadge",textContent:t.soldout})]:[]),...(p.status==="draft"?[el("span",{className:"pkd",textContent:t.draft})]:[])]),
    el("div",{className:"pkb"},[...(tx(pk.tag)?[el("p",{className:"tag",textContent:tx(pk.tag)})]:[]),el("h3",{textContent:nm(p)}),...(sm(p)?[el("p",{className:"ssum",textContent:sm(p)})]:[]),
      ...(solo(pk)?[]:[el("p",{className:"pkr",textContent:pk.parts.map(pt=>t.roles[pt.key]||pt.key).join(" / ")})]),
      el("div",{className:"pkp"},[el("b",{textContent:cur(unit(p))+(pk.from?"~":"")}),...(isOff(p)?[el("span",{className:"pkw2"},[t.packWas+" ",el("s",{textContent:cur(p.price)})]),el("em",{textContent:pct(p)})]:[])]),...(saleNote(p)?[saleNote(p)]:[]),
      ...(m?[m]:[]),el("span",{className:"btn",textContent:t.view})])])}
function sampleEls(ss){const im=ss.filter(i=>i.kind==="image"),yt=ss.filter(i=>i.kind==="youtube"),au=ss.filter(i=>i.kind==="audio"),out=[];
  if(im.length)out.push(el("div",{className:"pks imgs"},im.map(i=>{const g=el("img",{alt:i.caption||"",loading:"lazy",decoding:"async"}),b=el("button",{type:"button",className:"pkim"},[g]);
    const fit=()=>{if(g.naturalWidth)b.style.setProperty("--r",(g.naturalWidth/g.naturalHeight).toFixed(3))};g.addEventListener("load",fit);g.src=i.url;if(g.complete)fit();b.onclick=()=>zoom(i.url);return b})));
  if(yt.length)out.push(el("div",{className:"pks yts"},yt.map(i=>{const b=el("button",{type:"button",className:"pkyt",ariaLabel:t.play+(i.caption?" · "+i.caption:"")},[el("img",{src:ytImg(i.url),alt:"",loading:"lazy",decoding:"async"}),el("span",{className:"pkpl"})]);
    b.onclick=()=>b.replaceWith(el("iframe",{src:"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(i.url)+"?autoplay=1&rel=0",allow:"autoplay; encrypted-media; picture-in-picture",allowFullscreen:true,title:i.caption||"YouTube"}));
    return el("figure",{},[b,...(i.caption?[el("figcaption",{textContent:i.caption})]:[])])})));
  if(au.length)out.push(el("div",{className:"pks aus"},au.map(i=>el("div",{},[el("b",{textContent:i.caption||""}),el("audio",{controls:true,preload:"none",src:i.url})]))));
  return out}
function drawPack(p){const pk=p.pack,U=buyUI(p),off=isOff(p),picks=[];panel.classList.add("pack");
  const sec=(h,...k)=>el("section",{className:"pksec"},[el("h3",{textContent:h}),...k]);
  const head=el("div",{className:"pkh"},[el("p",{className:"tag",textContent:[t[p.kind]||t.plan,tx(pk.tag)].filter(Boolean).join(" / ")}),el("h2",{textContent:nm(p)}),...(sm(p)?[el("p",{className:"pklead",textContent:sm(p)})]:[])]);
  /* 구성: 파트마다 누가 맡는지 */
  const inc=el("ul",{className:"pkinc"},pk.parts.map(pt=>el("li",{},[el("b",{textContent:t.roles[pt.key]||pt.key}),el("span",{},(pt.who||[]).flatMap((w,i)=>[...(i?[el("i",{textContent:" / "})]:[]),whoN(w),...(tx(w.note)?[el("small",{textContent:" ("+tx(w.note)+")"})]:[])]))])));
  /* 만드는 사람들: 담당마다 작품 몇 점 + 고를 수 있으면 '선택' */
  const team=pk.parts.map(pt=>{const sel=pt.opt&&U.canOrder?U.sels.find(s=>s.dataset.n===pt.opt):null;
    const blocks=(pt.who||[]).map(w=>{const ss=samples(w);if(!ss.length&&!sel)return null;const val=w.val||w.name;let btn=null;
      if(sel&&pt.who.length>1){btn=el("button",{type:"button",className:"pkpick"});btn.onclick=()=>{sel.value=sel.value===val?"":val;sel.dispatchEvent(new Event("change"))}}
      const a=el("article",{className:"pkw"},[el("div",{className:"pkwh"},[el("h5",{textContent:whoN(w)}),...(tx(w.note)?[el("span",{className:"pkn",textContent:tx(w.note)})]:[]),...(w.page?[el("a",{className:"pkfo",href:"../"+w.page+"/",target:"_blank",rel:"noopener",textContent:t.folio})]:[]),...(btn?[btn]:[])]),...sampleEls(ss)]);
      if(btn)picks.push([sel,val,btn,a]);return a}).filter(Boolean);
    return blocks.length?el("div",{className:"pkpart"},[...(solo(pk)?[]:[el("h4",{textContent:t.roles[pt.key]||pt.key})]),...blocks]):null}).filter(Boolean);
  /* 가격표: pack.menu 가 있으면 옵션에서 표를 만들어요. 줄을 누르면 그 값이 선택돼요.
     menu = {opt:"기본이 되는 옵션 이름", groups:[{t:{ko,ja,en},v:[값]}], label:{옵션:{값:{ko,ja,en}}}, desc:{옵션:{값:{ko,ja,en}}}, notes:[{t,d}]} */
  const mrows=[];let menu=null;
  if(pk.menu&&(p.options||[]).length){const mn=pk.menu,os=p.options,main=os.find(o=>o.name===mn.opt)||os[0],of=(k,o,v)=>tx(((mn[k]||{})[o.name]||{})[v]);
    const ptxt=(o,v,base)=>{const a=Number((o.add||{})[v])||0,c=capOf(p,o,v);return (base?"":"+")+cur(base+a)+(c?"~"+cur(base+c):varyOf(p,o,v)?"~":"")};
    const row=(o,v,base)=>{const sel=U.canOrder?U.sels.find(x=>x.dataset.n===o.name):null,zero=o.values.find(x=>!(Number((o.add||{})[x])||0))||"",ds=of("desc",o,v);
      const r=el(sel?"button":"div",{className:"pkmi"},[el("span",{className:"pkmn"},[el("b",{textContent:of("label",o,v)||oV(o,v)}),...(ds?[el("small",{textContent:ds})]:[])]),el("span",{className:"pkmp",textContent:ptxt(o,v,base)})]);
      if(sel){r.type="button";r.onclick=()=>{sel.value=!base&&sel.value===v?zero:v;sel.dispatchEvent(new Event("change"))};mrows.push([sel,v,r])}return r};
    const kids=[];(mn.groups||[{v:main.values}]).forEach(g=>{if(tx(g.t))kids.push(el("h4",{textContent:tx(g.t)}));(g.v||[]).filter(v=>main.values.includes(v)).forEach(v=>kids.push(row(main,v,unit(p))))});
    const adds=os.filter(o=>o!==main).flatMap(o=>o.values.filter(v=>Number((o.add||{})[v])>0).map(v=>row(o,v,0)));
    if(adds.length)kids.push(el("h4",{textContent:t.menuAdd}),...adds);
    if((mn.notes||[]).length)kids.push(el("h4",{textContent:t.menuEtc}),el("ul",{className:"pkmx"},mn.notes.map(n=>el("li",{},[el("b",{textContent:tx(n.t)}),el("span",{textContent:tx(n.d)})]))));
    const hasN=(mn.notes||[]).length>0,hasV=os.some(o=>o.values.some(v=>varyOf(p,o,v)));
    menu=sec(t.menuT,el("div",{className:"pkmenu"},kids),...(hasN||hasV?[el("p",{className:"pknote",textContent:t.vn(hasV,hasN)})]:[]))}
  /* 타입별 참고 작품: pack.refs = [{t:{ko,ja,en}, yt:[유튜브 영상 ID]}] */
  const refs=(pk.refs||[]).length?sec(t.refT,...pk.refs.map(g=>el("div",{className:"pkpart"},[el("h4",{textContent:tx(g.t)}),...sampleEls((g.yt||[]).map(id=>({kind:"youtube",url:id})))]))):null;
  const sync=()=>{picks.forEach(([sel,val,btn,a])=>{const on=sel.value===val;btn.textContent=on?t.picked:t.pick;btn.setAttribute("aria-pressed",String(on));a.classList.toggle("on",on)});mrows.forEach(([sel,v,r])=>r.setAttribute("aria-pressed",String(sel.value===v)))};
  U.sels.forEach(s=>s.addEventListener("change",sync));sync();
  /* 진행 순서: 단품(믹싱 · 일러스트 · 영상)은 그 분야에 맞는 말로 */
  /* 한정 수량(런칭 프로모션) 상품은 착수금 50% + 잔금이 아니라 전액 선결제라서, 진행 순서의 결제 · 납품 단계를 그에 맞게 보여요 */
  const one=solo(pk),steps=pk.limit&&t.stepsP?[t.steps[0],t.steps[1],...t.stepsP]:t.stepK[p.kind]?[t.steps[0],...t.stepK[p.kind],t.steps[3]]:t.steps;
  const flow=el("ol",{className:"pkflow"},steps.map(([a,b])=>el("li",{},[el("b",{textContent:a}),el("span",{textContent:b})])));
  /* 구매 칸 */
  const sN=saleNote(p),price=el("div",{className:"pkpr"},[...(off&&tx(pk.priceLabel)&&!(p.sale_label&&tx(p.sale_label))?[el("p",{textContent:tx(pk.priceLabel)})]:[]),el("b",{textContent:cur(unit(p))+(pk.from?"~":"")}),...(off?[el("p",{className:"pkwas"},[t.packWas+" ",el("s",{textContent:cur(p.price)})," ",el("em",{textContent:pct(p)})])]:[]),...(sN?[sN]:[])]);
  const m=meter(p),hasAdd=(p.options||[]).some(o=>o.add&&Object.values(o.add).some(Number));
  const buy=el("div",{className:"pkbuy"},[price,...(m?[m]:[]),...(U.canOrder?[...U.sels.map(s=>el("label",{className:"pksel"},[el("span",{textContent:s.getAttribute("aria-label")}),s])),...(U.lim>1?[U.qty]:[]),...(U.lim>1||hasAdd?[U.tot]:[])]:[]),U.acts,
    ...(U.canOrder?[el("p",{className:"pklater",textContent:pk.limit&&t.payLaterP?t.payLaterP:t.payLater})]:[]),...fxNote(),...(!U.so&&!U.live&&p.buy_mode==="order"?[el("p",{className:"note",textContent:t.closed})]:[]),el("a",{className:"pkask",href:"../contact/",textContent:t.askPre})]);
  const main=el("div",{className:"pkmain"},[...(one?[]:[sec(t.inc,inc)]),...(menu?[menu]:[]),...(refs?[refs]:[]),...(team.length?[sec(one?t.folioT:t.team,...(picks.length?[el("p",{className:"pknote",textContent:t.teamNote})]:[]),...team)]:[]),sec(t.flow,flow),
    sec((POL[L]||POL.ko).mustT,el("ul",{className:"pkmust"},polOf(p).map(x=>el("li",{textContent:x}))),el("a",{className:"pkask",href:"/terms/",target:"_blank",rel:"noopener",textContent:(POL[L]||POL.ko).all})),
    ...(dt(p)?[sec(t.detail,el("p",{className:"pktxt"},lines(dt(p))))]:[]),...(S.policy?[el("details",{className:"pkpol"},[el("summary",{textContent:t.policy}),el("p",{},lines(S.policy))])]:[])]);
  /* 휴대폰: 아래에 붙어 있는 주문 띠 */
  const go=el("button",{type:"button",className:"btn",textContent:U.so?t.soldout:t.order,disabled:!U.buy||!U.live});go.onclick=()=>U.buy&&U.buy();
  const bar=el("div",{className:"pkbar"},[el("div",{},[el("b",{textContent:cur(unit(p))}),...(off?[el("span",{className:"pkw2"},[t.packWas+" ",el("s",{textContent:cur(p.price)})])]:[])]),go]);
  panel.append(xBtn(),el("div",{className:"pkg"},[head,el("aside",{className:"pkside"},[buy]),main]),...(U.canOrder?[bar]:[]))}

/* 장바구니 */
/* 바로 구매: 장바구니를 거치지 않고 그 상품 하나만 주문서로 (장바구니에 담긴 것은 그대로 둬요) */
let DIRECT=null;
const orderable=p=>p&&(p.status==="sale"||(PREV&&p.status==="draft"))&&p.buy_mode==="order";
const itemsOf=()=>(DIRECT?[DIRECT]:getCart()).map(c=>({c,p:P.find(p=>p.id===c.id)})).filter(x=>orderable(x.p));
const money=its=>{const sub=its.reduce((a,x)=>a+(unit(x.p)+oAdd(x.p,x.c.opts))*x.c.qty,0),goods=its.some(x=>x.p.kind==="goods"),ship=goods?(S.free_over!=null&&sub>=S.free_over?0:S.ship_fee||0):0;return {sub,ship,total:sub+ship,goods}};
function drawCart(){
  const its=itemsOf();setCart(its.map(x=>x.c));
  panel.append(xBtn(),el("h2",{textContent:t.cart}));
  if(!its.length){panel.append(el("p",{className:"empty",textContent:t.empty}));return}
  const ul=el("ul",{className:"slines"});
  its.forEach(({c,p})=>{const lim=Math.max(1,Math.min(p.max_qty||10,p.stock==null?999:p.stock));
    const mi=el("button",{type:"button",textContent:"−",disabled:c.qty<=1}),pl=el("button",{type:"button",textContent:"+",disabled:c.qty>=lim}),rm=el("button",{type:"button",className:"srm",textContent:t.remove});
    const setQ=n=>{const all=getCart(),h=all.find(x=>x.k===c.k);if(h){h.qty=n;setCart(all)}open("cart")};
    mi.onclick=()=>setQ(c.qty-1);pl.onclick=()=>setQ(c.qty+1);rm.onclick=()=>{setCart(getCart().filter(x=>x.k!==c.k));open("cart")};
    const img=(p.images||[])[0];
    ul.append(el("li",{},[img?el("img",{src:img,alt:""}):el("span",{className:"sno",textContent:"RIF"}),el("div",{},[el("b",{textContent:nm(p)}),...(oTxt(p,c.opts)?[el("small",{textContent:oTxt(p,c.opts)})]:[]),el("div",{className:"sstep"},[mi,el("output",{textContent:String(c.qty)}),pl]),rm]),el("b",{className:"slp",textContent:cur((unit(p)+oAdd(p,c.opts))*c.qty)+(varySel(p,c.opts)?"~":"")})]))});
  const m=money(its);
  panel.append(ul,el("div",{className:"ssum2"},[el("div",{className:"srow"},[el("span",{textContent:t.sub}),el("span",{textContent:cur(m.sub)})]),...(m.goods?[el("div",{className:"srow"},[el("span",{textContent:t.ship}),el("span",{textContent:m.ship?cur(m.ship):t.free})])]:[]),el("div",{className:"srow big"},[el("span",{textContent:t.pay}),el("b",{},bothK(m.total,its.some(x=>varySel(x.p,x.c.opts))?"~":""))])]),...(its.some(x=>varySel(x.p,x.c.opts))?[el("p",{className:"note",textContent:t.vn(1,0)})]:[]),...fxNote());
  const go=el("button",{type:"button",className:"btn wide",textContent:t.order,disabled:!S.open&&!PREV});go.onclick=()=>open("check");panel.append(go);if(!S.open&&!PREV)panel.append(el("p",{className:"note",textContent:t.closed}))}

/* 주문서 */
function drawCheck(){
  const its=itemsOf();if(!its.length){open("cart");return}const m=money(its),ovs0=OVS;
  const f=(id,lab,type,req,ac)=>el("label",{},[el("span",{textContent:lab}),el("input",{id,type:type||"text",required:!!req,autocomplete:ac||"off",maxLength:type==="email"?120:200})]);
  const form=el("form",{className:"sform"},[f("sname",t.name,"text",1,"name"),
    el("fieldset",{className:"sct"},[el("legend",{textContent:t.ct}),f("semail",t.em2,"email",0,"email"),f("sdisc",t.dc,"text",0,"off")]),
    f("sphone",m.goods?t.phShip:t.ph2,"tel",m.goods?1:0,"tel"),
    ...(m.goods?[f("szip",t.zip,"text",1,"postal-code"),f("saddr",t.addr,"text",1,"street-address")]:[]),
    el("label",{},[el("span",{textContent:t.memo}),el("textarea",{id:"smemo",rows:2,maxLength:500})]),
    el("label",{className:"sagree"},[el("input",{type:"checkbox",id:"sagr",required:true}),el("span",{textContent:t.agree})]),
    ...(its.some(x=>x.p.kind!=="goods")?[el("label",{className:"sagree"},[el("input",{type:"checkbox",id:"sagr2",required:true}),el("span",{},[(POL[L]||POL.ko).agreeC," ",el("a",{href:"/terms/",target:"_blank",rel:"noopener",textContent:(POL[L]||POL.ko).read})])])]:[]),
    el("div",{className:"scp"},[el("input",{id:"scode",maxLength:24,placeholder:sx().cp,autocomplete:"off",ariaLabel:sx().cp}),el("button",{type:"button",className:"btn ghost",id:"scgo",textContent:sx().cpGo})]),
    el("p",{className:"note",id:"scmsg",hidden:true}),
    el("div",{className:"srow off",id:"scrow",hidden:true},[el("span",{textContent:sx().cpOff}),el("b",{id:"scamt"})]),
    ...(ME&&ME.points>0?[el("div",{className:"scp"},[el("input",{id:"spts",type:"number",min:0,step:10,max:ME.points,inputMode:"numeric",placeholder:ax().ptUse(won(ME.points)),ariaLabel:ax().pt}),el("button",{type:"button",className:"btn ghost",id:"sptall",textContent:ax().ptAll})]),
      el("div",{className:"srow off",id:"sprow",hidden:true},[el("span",{textContent:ax().pt}),el("b",{id:"spamt"})])]:[]),
    ...(ME&&Number(ME.point_rate)>0?[el("p",{className:"note",id:"searn"})]:[]),
    ...(!ME&&MEMBERS?[(()=>{const b=el("button",{type:"button",className:"slook",textContent:ax().ckHint});b.onclick=()=>open("acct");return b})()]:[]),
    el("div",{className:"srow big"},[el("span",{textContent:its.some(x=>x.p.kind!=="goods")?t.totC:t.pay}),el("b",{id:"stotal"},bothK(m.total))]),
    ...(its.some(x=>varySel(x.p,x.c.opts))?[el("p",{className:"note",textContent:t.vn(1,0)})]:[]),
    ...fxNote(),el("p",{className:"note err",id:"serr",hidden:true}),
    el("div",{className:"wr"},[el("button",{type:"button",className:"btn ghost",id:"sback",textContent:t.back}),el("button",{className:"btn",id:"sgo",textContent:t.place})])]);
  panel.append(xBtn(),el("h2",{textContent:t.ckTitle}),form);
  form.querySelector("#sback").onclick=()=>open("cart");
  /* 쿠폰: 서버가 지금 가격으로 할인액을 계산해 줘요. 주문할 때 서버에서 한 번 더 확인해요 */
  let coupon="";const q=i=>form.querySelector("#"+i),cpErr=m2=>{const k=Object.keys(sx().ce).find(k=>String(m2).includes(k));return k?sx().ce[k]:String(m2)};
  let cdisc=0;const ptI=q("spts"),ptsNow=()=>ptI?Math.max(0,Math.min(Math.floor(Number(ptI.value)||0),ME?ME.points:0,m.sub-cdisc)):0;
  const recalc=()=>{const p2=ptsNow();if(q("sprow")){q("sprow").hidden=!p2;q("spamt").textContent=p2?"− "+cur(p2):""}q("stotal").replaceChildren(...bothK(m.total-cdisc-p2));
    if(q("searn")){const e2=Math.floor(Math.max(0,m.sub-cdisc-p2)*Number(ME.point_rate)/100/10)*10;q("searn").textContent=e2>0?ax().earn(won(e2)):"";q("searn").hidden=!e2}};
  const cpShow=d=>{cdisc=d||0;q("scrow").hidden=!d;q("scamt").textContent=d?"− "+cur(d):"";recalc()};
  if(ptI){ptI.oninput=recalc;q("sptall").onclick=()=>{ptI.value=Math.min(ME.points,m.sub-cdisc);recalc()}}
  if(ME){[["sname",ME.name],["semail",ME.email],["sphone",ME.phone],["szip",ME.zip],["saddr",[ME.addr,ME.addr2].filter(Boolean).join(" ")]].forEach(([i,v])=>{if(q(i)&&v)q(i).value=v})}recalc();
  q("scgo").onclick=async()=>{const msg=q("scmsg");if(coupon){coupon="";q("scode").value="";q("scode").disabled=false;q("scgo").textContent=sx().cpGo;msg.hidden=true;cpShow(0);return}
    const code=q("scode").value.trim().toUpperCase();if(!code)return;q("scgo").disabled=true;
    const {data,error}=await (PREV?db:fdb).rpc("store_coupon_check",{p_code:code,p_items:{cc:CC,lang:L,items:its.map(x=>({id:x.p.id,qty:x.c.qty,opts:x.c.opts}))}});q("scgo").disabled=false;
    if(error){msg.className="note err";msg.textContent=cpErr(error.message);msg.hidden=false;cpShow(0);return}
    coupon=data.code;q("scode").value=data.code;q("scode").disabled=true;q("scgo").textContent=sx().cpX;msg.hidden=true;cpShow(data.discount)};
  q("scode").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();q("scgo").click()}});
  form.onsubmit=async e=>{e.preventDefault();const g=i=>{const x=form.querySelector("#"+i);return x?x.value.trim():""},er=form.querySelector("#serr"),b=form.querySelector("#sgo");
    const pu=ptsNow();if(pu>0&&pu<(ME.point_min||0)){er.textContent=ax().ptMin(won(ME.point_min));er.hidden=false;return}
    if(!g("semail")&&!g("sdisc")){er.textContent=t.ctNeed;er.hidden=false;form.querySelector("#semail").focus();return}
    b.disabled=true;er.hidden=true;
    const cc=await myCC().catch(()=>"");
    /* 주문서를 그린 뒤에 접속 나라가 확인되어 가격표가 달라졌으면, 바뀐 금액을 보여 드리고 다시 주문받아요 */
    if(ovM()>0&&(ovsOf(cc||"")!==ovs0||OVS!==ovs0)){b.disabled=false;const was=OVS;setRegion(cc);if(was!==OVS)draw();open("check");say(t.repriced);return}
    const {data,error}=await (PREV?db:fdb).rpc("store_order",{p:{cc,lang:L,name:g("sname"),email:g("semail"),phone:g("sphone"),zip:g("szip"),addr:g("saddr"),discord:g("sdisc"),memo:g("smemo"),items:its.map(x=>({id:x.p.id,qty:x.c.qty,opts:x.c.opts})),...(coupon?{coupon}:{}),...(pu>0?{points:pu}:{})}});
    b.disabled=false;
    if(error){const m2=String(error.message||""),k=Object.keys(t.e).find(k=>m2.includes(k));er.textContent=t.err+(/coupon/.test(m2)?cpErr(m2):/profile required/.test(m2)?ax().fillNote:/points|login required/.test(m2)?ax().ptErr:k?t.e[k]+(m2.includes(":")&&/stock|sale|option/.test(k)?" ("+m2.split(":").slice(1).join(":").trim()+")":""):m2);er.hidden=false;if(/stock|sale/.test(m2))load();return}
    if(DIRECT)DIRECT=null;else setCart([]);lookName=g("sname");if(ME)refreshMe();/* 주문 확인 메일은 서버(DB 트리거 → store-status-mail)가 자동으로 보내요 */open("done",data&&typeof data==="object"?{...data,promo:its.some(x=>!!(x.p.pack&&x.p.pack.limit))}:data,g("semail"))}}

/* 완료 · 조회 */
/* PayPal 결제 — 금액은 서버(paypal-pay)가 주문에서 다시 계산하고, 결제 확인도 서버가 PayPal 에 직접 물어봐요 */
let ppCfg=null,ppSdk=null;
const PPTEST=(()=>{let on=/[?&]pptest/.test(location.search);try{if(on)sessionStorage.setItem("rif_pptest","1");else on=sessionStorage.getItem("rif_pptest")==="1"}catch(_){}return on})();
const ppCall=async b=>{const {data,error}=await db.functions.invoke("paypal-pay",{body:b});if(error){let m="";try{m=(await error.context.json()).error}catch(_){}throw new Error(m||error.message)}return data};
const ppLoad=c=>ppSdk||(ppSdk=new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="https://www.paypal.com/sdk/js?client-id="+encodeURIComponent(c.client)+"&currency="+c.currency+"&intent=capture&components=buttons";sc.onload=()=>ok(window.paypal);sc.onerror=()=>{ppSdk=null;no(new Error("sdk"))};document.head.append(sc)}));
/* 접속 나라: 한국 IP → 계좌 입금만, 해외 IP → PayPal만, 확인 못 하면 둘 다 (이 탭에서 한 번만 확인) */
let ccP=null;
const myCC=()=>ccP||(ccP=(async()=>{try{const c=sessionStorage.getItem("rif_cc");if(c)return c}catch(_){}
  const ask=(u,pick)=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),2500);return fetch(u,{signal:c.signal,cache:"no-store"}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(pick).finally(()=>clearTimeout(tm))};
  let cc="";try{cc=await ask("https://api.country.is/",x=>JSON.parse(x).country)}catch(_){try{cc=await ask("https://ipapi.co/country/",x=>x.trim().slice(0,2))}catch(_){}}
  cc=/^[A-Za-z]{2}$/.test(cc||"")?cc.toUpperCase():"";if(cc)try{sessionStorage.setItem("rif_cc",cc)}catch(_){}return cc})());
/* 한정 수량(런칭 프로모션) 상품이 들어 있는 주문은 착수금 50%가 아니라 전액 선결제라서 안내 문구가 달라요 */
const promoItems=its=>(its||[]).some(i=>{const p=P.find(x=>x.id===i.id);return !!(p&&p.pack&&p.pack.limit)});
function laterBox(promo){const k=promo?"laterP":"later",p=el("p",{textContent:t[k]});myCC().then(cc=>{if(cc==="KR")p.textContent=t[k+"KR"];else if(cc)p.textContent=t[k+"PP"]});return el("div",{className:"sguide"},[p])}
function payArea(no,mail,guide,after){const w=el("div",{className:"spay"});
  myCC().then(cc=>{const kr=cc==="KR",abroad=!!cc&&!kr;
    if(!abroad&&guide)w.append(el("div",{className:"sguide"},lines(guide)));
    if(!kr)w.append(ppBox(no,mail,after))});return w}
const ppLog=m=>{try{ppCall({action:"log",msg:String(m)})}catch(_){}};
/* 결제 창(팝업)이 막히는 브라우저를 위해: PayPal 결제 페이지로 이동했다가 돌아오는 방식도 함께 둬요 (주문번호·이메일은 주소가 아니라 이 탭에만 잠깐 보관) */
async function ppGo(no,mail,btn,msg){btn.disabled=true;try{const r=await ppCall({action:"create",no,email:mail,redirect:true});if(!r.link)throw new Error("no link");
  try{sessionStorage.setItem("rif_pp",JSON.stringify({no,email:mail,id:r.id,name:lookName}))}catch(_){}location.href=r.link}catch(e){btn.disabled=false;msg.className="note err";msg.textContent=t.ppErr;ppLog("redirect create: "+(e&&e.message))}}
function ppBox(no,mail,after){const box=el("div",{className:"spp",hidden:true});if(!no||!mail)return box;
  (async()=>{try{ppCfg=ppCfg||await ppCall({action:"config"});if(!ppCfg.on)return;
    /* 테스트(sandbox) 중에는 주소 끝에 ?pptest 를 붙인 사람에게만 보여요 — 손님이 가짜 돈으로 결제하지 않게 */
    if(ppCfg.env!=="live"&&!PPTEST)return;
    const q=await ppCall({action:"quote",no,email:mail});
    const msg=el("p",{className:"note",textContent:t.ppNote}),btns=el("div",{className:"sppb"});
    const go=el("button",{type:"button",className:"btn ghost sppgo",textContent:t.ppGo});go.onclick=()=>ppGo(no,mail,go,msg);
    box.append(el("b",{className:"sppt",textContent:t.ppT}),el("div",{className:"srow"},[el("span",{textContent:t.ppAmt}),el("b",{textContent:"US$"+q.amount+(L==="ja"&&fxOf()?"（約"+cur(q.krw)+"）":"")})]),btns,go,msg);box.hidden=false;
    const done=()=>{btns.replaceChildren();go.remove();const r=box.querySelector(".srow");if(r)r.remove();msg.className="note ok";msg.textContent=t.ppOk;panel.querySelectorAll(".sguide").forEach(x=>x.remove());if(after)after()};
    let pp=null;try{pp=await ppLoad(ppCfg)}catch(e){ppLog("sdk load: "+(e&&e.message));return}
    try{await pp.Buttons({style:{layout:"vertical",shape:"pill",label:"pay",height:44},
      createOrder:async()=>{try{return (await ppCall({action:"create",no,email:mail})).id}catch(e){ppLog("create: "+(e&&e.message));throw e}},
      onApprove:async d=>{try{await ppCall({action:"capture",no,email:mail,id:d.orderID});done()}catch(e){msg.className="note err";msg.textContent=t.ppErr;ppLog("capture: "+(e&&e.message))}},
      onError:e=>{msg.className="note err";msg.textContent=t.ppErr;ppLog("sdk: "+(e&&(e.message||e)))}}).render(btns)}catch(e){btns.remove();ppLog("render: "+(e&&e.message))}
  }catch(e){console.warn("paypal",e&&e.message)}})();
  return box}
/* PayPal 결제 페이지에서 돌아왔을 때: 결제 확정 후 주문 조회 화면으로 */
async function ppReturn(){const u=new URLSearchParams(location.search),r=u.get("ppret");if(r==null)return;
  let s={};try{s=JSON.parse(sessionStorage.getItem("rif_pp")||"{}")}catch(_){}
  history.replaceState(null,"",location.pathname+location.hash);
  if(r!=="1"||!s.no){if(s.no)say(t.ppCancel);return}
  try{await ppCall({action:"capture",no:s.no,email:s.email,id:u.get("token")||s.id});try{sessionStorage.removeItem("rif_pp")}catch(_){}say(t.ppOk)}catch(e){say(t.ppErr);ppLog("return capture: "+(e&&e.message))}
  open("look",{name:s.name||"",email:s.email})}
function drawDone(d,mail){
  panel.append(xBtn(),el("p",{className:"tag",textContent:"THANK YOU"}),el("h2",{textContent:t.doneT}),el("div",{className:"sno2"},[el("span",{textContent:t.doneNo}),el("b",{textContent:d.no})]),...(d.discount?[el("div",{className:"srow off"},[el("span",{textContent:sx().cpOff}),el("b",{textContent:"− "+cur(d.discount)})])]:[]),...(d.points_used?[el("div",{className:"srow off"},[el("span",{textContent:ax().pt}),el("b",{textContent:"− "+cur(d.points_used)})])]:[]),
    el("div",{className:"srow big"},[el("span",{textContent:t.tot}),el("b",{},bothK(d.total))]),/* 후불: 주문 완료 때는 결제 안내만, 결제는 발송 후 주문 조회에서 */laterBox(d.promo),...fxNote(),
    el("p",{className:"note",textContent:mail?t.doneMail:t.doneNoMail}),(()=>{const b=el("button",{type:"button",className:"btn",textContent:t.keep});b.onclick=close;return b})())}
let lookName="";
function orderCard(data,mail,name,refresh){const d=new Date(data.created_at);
  /* 전액 선결제 주문(요청한 선결제 금액 = 총 금액)과 더 낼 금액이 없는 납품은 "착수금 · 잔금" 대신 맞는 문구로 보여요 */
  const st=data.status,full=data.total>0&&(data.deposit||0)>=data.total,P2=t.stP||{};
  const stTx=(st==="shipped"&&data.deposit&&!(data.due>0)&&P2.shipped)||(full&&(st==="deposit"||st==="working")&&P2[st])||(st==="shipped"&&data.deposit?t.st.shippedD:t.st[st])||st;
  return el("div",{className:"slcard"},[el("div",{className:"slhd"},[el("b",{textContent:t.doneNo+" "+data.no}),el("span",{className:"note",textContent:isNaN(d)?"":d.toLocaleDateString(L==="ko"?"ko-KR":L==="ja"?"ja-JP":"en-US")})]),
    el("div",{className:"sstat "+data.status,textContent:stTx}),
    el("ul",{className:"slines sm"},(data.items||[]).map(i=>el("li",{},[el("div",{},[el("b",{textContent:i.name}),...(Object.keys(i.opts||{}).length?[el("small",{textContent:Object.entries(i.opts).map(([k,v])=>k+": "+v).join(" · ")})]:[]),el("small",{textContent:"× "+i.qty})]),el("b",{className:"slp",textContent:cur(i.unit*i.qty)})]))),...(data.discount?[el("div",{className:"srow off"},[el("span",{textContent:sx().cpOff}),el("b",{textContent:"− "+cur(data.discount)})])]:[]),...(data.points_used?[el("div",{className:"srow off"},[el("span",{textContent:ax().pt}),el("b",{textContent:"− "+cur(data.points_used)})])]:[]),...(data.points_earned?[el("div",{className:"srow"},[el("span",{textContent:ax().earned}),el("span",{textContent:"+ "+won(data.points_earned)})])]:[]),
    ...((data.parts||[]).map(x=>el("div",{className:"srow"},[el("span",{textContent:t.partL+" · "+((t.partN||{})[x.field]||x.field)}),el("b",{textContent:cur(x.base)})]))),el("div",{className:"srow big"},[el("span",{textContent:t.tot}),el("b",{},bothK(data.total))]),...(data.deposit&&!full?[el("div",{className:"srow"},[el("span",{textContent:t.depL}),el("b",{},bothK(data.deposit))])]:[]),...(data.paid_amount?[el("div",{className:"srow"},[el("span",{textContent:t.paidL}),el("b",{},bothK(data.paid_amount))])]:[]),
    ...(data.status==="new"?[laterBox(promoItems(data.items))]:[]),/* 착수금(deposit) · 잔금/발송(shipped) 단계에서만 결제 — 한국 IP는 계좌 입금, 해외 IP는 PayPal. 금액은 서버가 다시 계산 */
    ...((data.status==="deposit"||data.status==="shipped")&&data.due>0?[el("div",{className:"srow big"},[el("span",{textContent:t.dueNow}),el("b",{},bothK(data.due))]),payArea(data.no,mail,data.pay_guide,refresh)]:[]),...fxNote()])}
/* 메일의 '주문 취소' 버튼(?cancel=토큰): 입금 전(접수 · 착수금 대기) 주문만 무료로 취소 */
async function drawCancel(tok){
  const st=el("div",{className:"slout"});panel.append(xBtn(),el("h2",{textContent:t.cxT}),st);
  const {data:o,error}=await db.rpc("store_cancel_info",{p_token:tok});
  if(error||!o){st.append(el("p",{className:"note err",textContent:t.cxBad}));return}
  const card=el("div",{className:"slcard"},[el("div",{className:"slhd"},[el("b",{textContent:t.doneNo+" "+o.no})]),
    el("ul",{className:"slines sm"},(o.items||[]).map(i=>el("li",{},[el("div",{},[el("b",{textContent:i.name}),el("small",{textContent:"× "+i.qty})]),el("b",{className:"slp",textContent:cur(i.unit*i.qty)})]))),
    el("div",{className:"srow big"},[el("span",{textContent:t.tot}),el("b",{},bothK(o.total))])]);
  if(o.status==="cancel"){st.append(card,el("p",{className:"note ok",textContent:t.cxAlready}));return}
  if(!o.cancellable){st.append(card,el("p",{className:"note err",textContent:t.cxNo}));return}
  const msg=el("p",{className:"note"}),go=el("button",{type:"button",className:"btn",textContent:t.cxBtn}),keep=el("button",{type:"button",className:"btn ghost",textContent:t.cxKeep});
  keep.onclick=close;
  go.onclick=async()=>{go.disabled=keep.disabled=true;const {error:e}=await db.rpc("store_cancel_by_token",{p_token:tok});
    if(e){go.disabled=keep.disabled=false;msg.className="note err";msg.textContent=/not cancellable/.test(e.message||"")?t.cxNo:t.cxErr;return}
    go.remove();keep.textContent="OK";keep.disabled=false;msg.className="note ok";msg.textContent=t.cxDone};
  st.append(el("p",{textContent:t.cxLead}),card,msg,el("div",{style:"display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"},[go,keep]))}
function cancelLink(){const u=new URLSearchParams(location.search),k=u.get("cancel");if(!k)return;
  history.replaceState(null,"",location.pathname+location.hash);
  if(/^[0-9a-f-]{36}$/i.test(k))open("cancel",k);else say(t.cxBad)}
/* 주문 조회: 주문자 이름 + 이메일 → 그 사람의 주문 전부 (최근 20건) */
function drawLook(pre){
  const nm=el("input",{maxLength:40,autocomplete:"name",value:(pre&&pre.name)||lookName}),em=el("input",{type:"text",placeholder:t.lookCt,maxLength:120,autocomplete:"email",autocapitalize:"none",value:(pre&&pre.email)||""}),out=el("div",{className:"slout"});
  const b=el("button",{className:"btn",textContent:t.lookBtn});
  const form=el("form",{className:"sform"},[el("label",{},[el("span",{textContent:t.name}),nm]),el("label",{},[el("span",{textContent:t.lookCt}),em]),b]);
  form.onsubmit=async e=>{e.preventDefault();out.replaceChildren();b.disabled=true;lookName=nm.value.trim();const {data}=await db.rpc("store_lookup2",{p_name:nm.value,p_email:em.value});b.disabled=false;
    if(!data||!data.length){out.append(el("p",{className:"note err",textContent:t.noOrder}));return}
    out.replaceChildren(...data.map(o=>orderCard(o,em.value.trim(),nm.value.trim(),()=>form.requestSubmit())))};
  panel.append(xBtn(),el("h2",{textContent:t.look}),form,out);
  if(pre&&pre.name&&pre.email)setTimeout(()=>form.requestSubmit(),0)}

/* ===== 회원 (팬 계정) =====
   가입·로그인은 Supabase Auth. 직원 주소(@rif-studio.com)는 여기서 가입할 수 없어요 (서버에서 막아요).
   내 정보 · 주문 · 적립금은 서버 함수(fan_me · fan_save · fan_orders · fan_points_log · fan_withdraw)로만 읽고 써요. */
const AX={ko:{pwAsk:"회원 정보를 조회하거나 수정하시려면 비밀번호를 한 번 더 입력해 주십시오.",pwGo:"확인",fillBan:"연락처 · 디스코드 등 필수 정보가 아직 입력되지 않았습니다. 적립금 사용과 1:1 문의에 필요합니다.",fillGo:"정보 입력하기",joinLogin:"회원가입 · 로그인",pw2:"비밀번호 확인",pwRule:"영문과 숫자를 섞어 8자 이상",pwMis:"비밀번호가 일치하지 않습니다.",pwWeak:"비밀번호는 영문과 숫자를 조합해 8자 이상으로 설정해 주십시오. 이메일이나 지나치게 흔한 비밀번호는 사용할 수 없습니다.",locked:n=>"여러 차례 잘못 입력하셨습니다. "+n+"초 후 다시 시도해 주십시오.",staffNo:"직원 계정은 인트라넷에서 로그인해 주십시오.",phTaken:"이미 다른 계정에 등록된 휴대폰 번호입니다.",dcTaken:"이미 다른 계정에 등록된 디스코드 아이디입니다.",slow:"잠시 후 다시 눌러 주십시오.",login:"로그인",my:"내 계정",join:"회원가입",email:"이메일",pw:"비밀번호",pw8:"비밀번호 (8자 이상)",nick:"닉네임",go:"로그인",goJoin:"가입하기",toJoin:"신규 회원가입",toLogin:"기존 회원 · 로그인",forgot:"비밀번호 찾기",
  agree:"이용 안내 및 개인정보 수집 · 이용에 동의합니다. (필수)",age:"만 14세 이상입니다. (필수)",mkt:"세일 · 신상품 소식을 이메일로 받겠습니다. (선택)",privT:"개인정보 수집 · 이용 안내 보기",
  priv:"· 수집 항목: (필수) 이메일, 비밀번호, 닉네임, 이름, 휴대폰 번호, 디스코드 아이디 / (선택) 배송지 주소\n· 이용 목적: 회원 확인, 주문 연락 · 처리와 굿즈 배송, 디스코드 1:1 문의 응대, 적립금 관리, 문의 응대\n· 보관 기간: 탈퇴 시 즉시 삭제합니다. 다만 주문 기록은 전자상거래법에 따라 5년간 보관합니다.\n· 동의를 거부하실 수 있으나, 이 경우 회원가입이 불가합니다. 비회원으로도 주문하실 수 있습니다.\n· 문의: rif@rif-studio.com",
  sent:m=>m+" (으)로 인증 메일을 보냈습니다. 메일의 링크를 누르시면 가입이 완료됩니다. (메일이 보이지 않으면 스팸함도 확인해 주십시오)",exists:"이미 가입된 이메일입니다. 로그인하시거나 비밀번호 찾기를 이용해 주십시오.",badLogin:"이메일 또는 비밀번호가 올바르지 않습니다.",notConf:"아직 이메일 인증이 완료되지 않았습니다. 받으신 메일의 링크를 눌러 주십시오.",weak:"비밀번호는 8자 이상으로 설정해 주십시오.",fail:"잠시 후 다시 시도해 주십시오.",noJoin:"이 이메일로는 가입할 수 없습니다.",
  resetT:"비밀번호 찾기",resetGo:"재설정 메일 보내기",resetSent:"비밀번호 재설정 메일을 보냈습니다.",newpwT:"새 비밀번호 정하기",newpwGo:"비밀번호 바꾸기",newpwOk:"비밀번호를 변경했습니다.",
  or:"또는",withG:"Google로 계속하기",withX:"X(트위터)로 계속하기",hi:n=>n+" 님",pt:"적립금",ptHave:"보유 적립금",tabO:"주문 내역",tabP:"적립금",tabI:"내 정보",noOrders:"아직 주문 내역이 없습니다.",noPts:"아직 적립금 내역이 없습니다.",
  rs:{signup:"가입 축하",use:"주문에 사용",earn:"구매 적립",refund:"주문 취소 · 돌려받음","earn cancel":"주문 취소 · 적립 회수"},name:"이름 (실명)",phone:"휴대폰 번호",zip:"우편번호",addr:"주소",addr2:"상세 주소",discord:"디스코드 아이디 (1:1 문의용)",addrOpt:"배송지 (선택 · 굿즈 주문 시 자동으로 입력됩니다)",findAddr:"주소 찾기",need:"이름, 휴대폰 번호, 디스코드 아이디를 입력해 주십시오.",badDc:"디스코드 아이디를 확인해 주십시오. (영문 · 숫자 · _ . 2~32자)",badPhone:"휴대폰 번호를 확인해 주십시오.",fillT:"회원 정보 입력",fillNote:"주문 안내와 굿즈 배송을 위해 몇 가지 정보를 더 입력해 주십시오.",save:"저장",saved:"저장되었습니다 ✓",logout:"로그아웃",leave:"회원 탈퇴",
  leaveQ:"정말 탈퇴하시겠습니까?\n계정과 적립금이 즉시 삭제되며 복구할 수 없습니다. (주문 기록은 관련 법령에 따라 보관됩니다)",left:"탈퇴가 완료되었습니다. 그동안 이용해 주셔서 감사합니다.",chpw:"비밀번호 바꾸기",
  ptUse:b=>"적립금 쓰기 (보유 "+b+")",ptAll:"모두 쓰기",ptMin:m=>"적립금은 "+m+"부터 사용하실 수 있습니다.",ptErr:"적립금을 사용할 수 없습니다. 보유 적립금을 확인해 주십시오.",earn:e=>"결제가 확인되면 약 "+e+" 적립됩니다.",earned:"적립",
  ckHint:"로그인하시면 적립금을 사용하고 적립할 수 있습니다 · 로그인 / 회원가입",monly:"회원가",mprice:pv=>"회원가 "+pv+" · 로그인 시 적립됩니다",welcome:"가입이 완료되었습니다. 환영합니다!"},
 ja:{pwAsk:"会員情報の確認・変更には、パスワードをもう一度入力してください。",pwGo:"確認",fillBan:"連絡先やDiscordなどの必須情報がまだ未入力です。ポイント利用と1対1のお問い合わせに必要です。",fillGo:"情報を入力する",joinLogin:"会員登録 · ログイン",pw2:"パスワード（確認）",pwRule:"英字と数字を含む8文字以上",pwMis:"パスワードが一致しません。",pwWeak:"パスワードは英字と数字を含む8文字以上にしてください。メールアドレスやよくあるパスワードは使えません。",locked:n=>"何度か間違えました。"+n+"秒後にもう一度お試しください。",staffNo:"スタッフアカウントはイントラネットからログインしてください。",phTaken:"この電話番号はすでに別のアカウントで登録されています。",dcTaken:"このDiscord IDはすでに別のアカウントで登録されています。",slow:"少し時間をおいてもう一度お試しください。",login:"ログイン",my:"マイページ",join:"会員登録",email:"メールアドレス",pw:"パスワード",pw8:"パスワード（8文字以上）",nick:"ニックネーム",go:"ログイン",goJoin:"登録する",toJoin:"はじめての方 · 会員登録",toLogin:"会員の方 · ログイン",forgot:"パスワードをお忘れの方",
  agree:"ご利用案内と個人情報の収集・利用に同意します。（必須）",age:"14歳以上です。（必須）",mkt:"セール・新商品のお知らせをメールで受け取ります。（任意）",privT:"個人情報の収集・利用について",
  priv:"· 収集項目:（必須）メールアドレス、パスワード、ニックネーム、お名前、電話番号、Discord ID /（任意）お届け先住所\n· 利用目的: 会員確認、ご注文の処理と発送、ポイント管理、お問い合わせ対応\n· 保管期間: 退会後すぐに削除します。ただし注文記録は韓国の電子商取引法により5年間保管します。\n· 同意されない場合、会員登録はできませんが、非会員でもご注文いただけます。\n· お問い合わせ: rif@rif-studio.com",
  sent:m=>m+" に確認メールを送りました。メール内のリンクを押すと登録完了です。（届かない場合は迷惑メールもご確認ください）",exists:"すでに登録済みのメールアドレスです。ログインするか、パスワード再設定をご利用ください。",badLogin:"メールアドレスまたはパスワードが違います。",notConf:"メール認証がまだ完了していません。届いたメールのリンクを押してください。",weak:"パスワードは8文字以上にしてください。",fail:"しばらくしてからもう一度お試しください。",noJoin:"このメールアドレスでは登録できません。",
  resetT:"パスワード再設定",resetGo:"再設定メールを送る",resetSent:"パスワード再設定のメールを送りました。",newpwT:"新しいパスワード",newpwGo:"パスワードを変更",newpwOk:"パスワードを変更しました。",
  or:"または",withG:"Googleで続ける",withX:"X（Twitter）で続ける",hi:n=>n+" さん",pt:"ポイント",ptHave:"保有ポイント",tabO:"注文履歴",tabP:"ポイント",tabI:"会員情報",noOrders:"ご注文はまだありません。",noPts:"ポイント履歴はまだありません。",
  rs:{signup:"登録特典",use:"ご注文で利用",earn:"お買い物ポイント",refund:"注文キャンセル · 返還","earn cancel":"注文キャンセル · 取消"},name:"お名前（本名）",phone:"電話番号",zip:"郵便番号",addr:"ご住所",addr2:"建物名・部屋番号",discord:"Discord ID（1:1お問い合わせ用）",addrOpt:"お届け先（任意 · グッズご注文時に自動入力）",findAddr:"住所検索",need:"お名前・電話番号・Discord IDを入力してください。",badDc:"Discord IDをご確認ください。（英数字・_ . 2〜32文字）",badPhone:"電話番号をご確認ください。",fillT:"会員情報の入力",fillNote:"ご注文のご連絡とグッズ発送のため、いくつか教えてください。",save:"保存",saved:"保存しました ✓",logout:"ログアウト",leave:"退会する",
  leaveQ:"本当に退会しますか？\nアカウントとポイントはすぐに削除され、元に戻せません。（注文記録は法令に基づき保管されます）",left:"退会しました。ありがとうございました。",chpw:"パスワード変更",
  ptUse:b=>"ポイントを使う（保有 "+b+"）",ptAll:"すべて使う",ptMin:m=>"ポイントは "+m+" からご利用いただけます。",ptErr:"ポイントを利用できません。保有ポイントをご確認ください。",earn:e=>"お支払い確認後、約 "+e+" 分のポイントが貯まります。",earned:"獲得ポイント",
  ckHint:"ログインするとポイントが使えて貯まります · ログイン / 会員登録",monly:"会員価格",mprice:pv=>"会員価格 "+pv+" · ログインで適用",welcome:"登録が完了しました。ようこそ！"},
 en:{pwAsk:"Please enter your password again to view or edit your info.",pwGo:"Confirm",fillBan:"Required details such as phone and Discord are still missing. They are needed to use points and for 1:1 support.",fillGo:"Add details",joinLogin:"Sign up · Log in",pw2:"Confirm password",pwRule:"8+ characters with letters and numbers",pwMis:"The passwords don't match.",pwWeak:"Use at least 8 characters with both letters and numbers. Your email or very common passwords aren't allowed.",locked:n=>"Too many attempts. Please try again in "+n+" seconds.",staffNo:"Staff accounts log in from the intranet.",phTaken:"This phone number is already registered to another account.",dcTaken:"This Discord ID is already registered to another account.",slow:"Please wait a moment and try again.",login:"Log in",my:"My account",join:"Sign up",email:"Email",pw:"Password",pw8:"Password (8+ characters)",nick:"Nickname",go:"Log in",goJoin:"Create account",toJoin:"New here? Sign up",toLogin:"Already a member? Log in",forgot:"Forgot your password?",
  agree:"I agree to the terms and to the collection and use of my personal information. (Required)",age:"I am 14 or older. (Required)",mkt:"Email me about sales and new items. (Optional)",privT:"How we use your information",
  priv:"· What we collect: (required) email, password, nickname, full name, phone, Discord ID / (optional) shipping address\n· Why: to identify members, process and ship orders, manage points and answer questions\n· How long: deleted as soon as you close your account. Order records are kept for 5 years under Korean e-commerce law.\n· You may decline, but then you can't create an account. You can still order as a guest.\n· Contact: rif@rif-studio.com",
  sent:m=>"We sent a confirmation email to "+m+". Open the link in it to finish signing up. (Check your spam folder if you don't see it.)",exists:"This email is already registered. Log in or reset your password.",badLogin:"The email or password is incorrect.",notConf:"Your email isn't confirmed yet. Please open the link we sent you.",weak:"Please use at least 8 characters.",fail:"Please try again in a moment.",noJoin:"You can't sign up with this email.",
  resetT:"Reset password",resetGo:"Send reset email",resetSent:"We sent you an email to reset your password.",newpwT:"Set a new password",newpwGo:"Change password",newpwOk:"Your password has been changed.",
  or:"or",withG:"Continue with Google",withX:"Continue with X (Twitter)",hi:n=>"Hi, "+n,pt:"Points",ptHave:"Your points",tabO:"Orders",tabP:"Points",tabI:"My info",noOrders:"No orders yet.",noPts:"No points history yet.",
  rs:{signup:"Welcome bonus",use:"Used on an order",earn:"Earned from a purchase",refund:"Order cancelled · returned","earn cancel":"Order cancelled · reversed"},name:"Full name",phone:"Phone",zip:"Postal code",addr:"Address",addr2:"Apt, suite, etc.",discord:"Discord ID (for 1:1 support)",addrOpt:"Shipping address (optional · filled in for goods orders)",findAddr:"Find address",need:"Please enter your name, phone number and Discord ID.",badDc:"Please check your Discord ID (letters, numbers, _ and ., 2–32 characters).",badPhone:"Please check your phone number.",fillT:"Complete your profile",fillNote:"Please add a few details so we can contact you and ship goods.",save:"Save",saved:"Saved ✓",logout:"Log out",leave:"Delete account",
  leaveQ:"Delete your account?\nYour account and points are removed right away and can't be restored. (Order records are kept as required by law.)",left:"Your account has been deleted. Thank you.",chpw:"Change password",
  ptUse:b=>"Use points (you have "+b+")",ptAll:"Use all",ptMin:m=>"Points can be used from "+m+".",ptErr:"Points couldn't be applied. Please check your balance.",earn:e=>"You'll earn about "+e+" in points once payment is confirmed.",earned:"Points earned",
  ckHint:"Log in to use and earn points · Log in / Sign up",monly:"Member price",mprice:pv=>"Member price "+pv+" · log in to get it",welcome:"You're all set. Welcome!"}};
const ax=()=>AX[L]||AX.ko;
let EXT=null;const extProviders=async()=>{if(EXT)return EXT;try{EXT=(await fetch(RIF.URL+"/auth/v1/settings",{headers:{apikey:RIF.KEY}}).then(r=>r.json())).external||{}}catch(_){EXT={}}return EXT};
async function refreshMe(){if(!MEMBERS){ME=null;labels();return null}try{const s=(await fdb.auth.getSession()).data.session;if(!s)ME=null;else{const {data}=await fdb.rpc("fan_me");ME=data||null}}catch(_){ME=null}labels();return ME}
const STORE_URL=location.origin+"/store/";
const PHONE_RE=/^\+?[0-9][0-9\-\s()]{7,19}$/,DC_RE=/^@?[A-Za-z0-9_.]{2,32}(#[0-9]{4})?$/;
/* 필수 항목 검사: 이름 · 휴대폰 · 디스코드. 문제가 있으면 안내 문구를, 없으면 "" */
/* 비밀번호 규칙: 8자 이상, 영문+숫자, 이메일·닉네임·흔한 비밀번호 금지 */
const COMMON_PW=["password","password1","passw0rd","12345678","123456789","1234567890","qwer1234","qwerty123","1q2w3e4r","1q2w3e4r5t","asdf1234","abcd1234","a1234567","a12345678","iloveyou1","admin1234","test1234","zxcv1234","q1w2e3r4","1234qwer","qwerasdf1","hello1234","rifstudio1","abc12345"];
const pwErr=(pw,em,nk)=>{const l=pw.toLowerCase(),loc=String(em||"").split("@")[0].toLowerCase();
  return pw.length<8||!/[A-Za-z]/.test(pw)||!/[0-9]/.test(pw)||COMMON_PW.includes(l)||(loc.length>=4&&l.includes(loc))||(nk&&nk.length>=4&&l.includes(nk.toLowerCase()))||/^(.)\1+$/.test(pw)?ax().pwWeak:""};
const saveErr=e=>{const m=String((e&&e.message)||e);return /phone taken/.test(m)?ax().phTaken:/discord taken/.test(m)?ax().dcTaken:/bad phone/.test(m)?ax().badPhone:/bad discord/.test(m)?ax().badDc:/required/.test(m)?ax().need:ax().fail};
/* 로그인 5번 틀리면 60초 잠금 (서버에도 횟수 제한이 따로 있어요) */
const lockLeft=()=>{try{const o=JSON.parse(sessionStorage.getItem("rif-fan-lock")||"{}");return o.until&&o.until>Date.now()?Math.ceil((o.until-Date.now())/1000):0}catch(_){return 0}};
const lockFail=()=>{try{const o=JSON.parse(sessionStorage.getItem("rif-fan-lock")||"{}");o.n=(o.n||0)+1;if(o.n>=5){o.until=Date.now()+60000;o.n=0}sessionStorage.setItem("rif-fan-lock",JSON.stringify(o))}catch(_){}};
const seen=()=>{try{return localStorage.getItem("rif-fan-seen")==="1"}catch(_){return false}},markSeen=()=>{try{localStorage.setItem("rif-fan-seen","1")}catch(_){}};
let pwOkUntil=0;/* 내 정보 탭 비밀번호 확인이 유효한 시각 */
const needFill=()=>!!ME&&(!ME.name||!ME.phone||!ME.discord||!ME.agreed);
const pfErr=pf=>!pf.name||!pf.phone||!pf.discord?ax().need:!PHONE_RE.test(pf.phone)?ax().badPhone:!DC_RE.test(pf.discord)?ax().badDc:"";
/* 한국 주소 찾기 (카카오 우편번호 서비스, 무료). 해외 주소는 직접 입력 */
let DAUM=null;const daum=()=>DAUM||(DAUM=new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";sc.onload=ok;sc.onerror=no;document.head.append(sc)}));
function addrBlock(v,prefix){v=v||{};const id=k=>prefix+k;
  const zip=el("input",{id:id("zp"),value:v.zip||"",autocomplete:"postal-code",maxLength:10,placeholder:ax().zip}),a1=el("input",{id:id("ad"),value:v.addr||"",autocomplete:"address-line1",maxLength:200,placeholder:ax().addr}),a2=el("input",{id:id("a2"),value:v.addr2||"",autocomplete:"address-line2",maxLength:100,placeholder:ax().addr2});
  const fb=el("button",{type:"button",className:"btn ghost",textContent:ax().findAddr});
  fb.onclick=async()=>{try{await daum();new daum.Postcode({oncomplete:d=>{zip.value=d.zonecode;a1.value=d.roadAddress||d.jibunAddress;a2.focus()}}).open()}catch(_){a1.focus()}};
  return el("div",{className:"saddrb"},[el("span",{className:"note",textContent:ax().addrOpt}),el("div",{className:"scp"},[zip,fb]),a1,a2])}
const profileFields=(v,prefix,withNick)=>{v=v||{};const f=(k,lab,val,ac,req,type)=>el("label",{},[el("span",{textContent:lab+(req?" *":"")}),el("input",{id:prefix+k,value:val||"",autocomplete:ac||"off",maxLength:k==="ph"?20:k==="dc"?40:k==="nk"?30:40,required:!!req,type:type||"text"})]);
  return [...(withNick?[f("nk",ax().nick,v.nick,"nickname",1)]:[]),f("nm",ax().name,v.name,"name",1),f("ph",ax().phone,v.phone,"tel",1,"tel"),f("dc",ax().discord,v.discord,"off",1),addrBlock(v,prefix)]};
const readProfile=(root,prefix)=>{const g=k=>{const x=root.querySelector("#"+prefix+k);return x?x.value.trim():""};return {nick:g("nk"),name:g("nm"),phone:g("ph"),discord:g("dc"),zip:g("zp"),addr:g("ad"),addr2:g("a2")}};
function drawAcct(mode,note){
  panel.classList.add("sacct");const t0=Date.now();
  if(!ME&&!mode)mode=seen()?"login":"join";/* 처음 온 손님에게는 가입 화면부터 */
  const msg=el("p",{className:"note",hidden:!note,textContent:note||""}),say=(m,bad)=>{msg.textContent=m;msg.className="note"+(bad?" err":"");msg.hidden=false};
  const inp=(id,lab,type,ac,min)=>el("label",{},[el("span",{textContent:lab}),el("input",{id,type:type||"text",required:true,autocomplete:ac||"off",maxLength:type==="email"?120:72,...(min?{minLength:min}:{})})]);
  const link=(tx2,fn)=>{const b=el("button",{type:"button",textContent:tx2});b.onclick=fn;return b};
  const authErr=e=>{const m=String((e&&e.message)||e);return /Invalid login/i.test(m)?ax().badLogin:/not confirmed/i.test(m)?ax().notConf:/at least|weak|short/i.test(m)?ax().weak:/Database error|signup disabled|not allowed/i.test(m)?ax().noJoin:ax().fail};
  /* 새 비밀번호 (메일의 재설정 링크로 들어왔을 때) */
  if(mode==="newpw"){const f=el("form",{className:"sform"},[inp("apw",ax().pw8,"password","new-password",8),inp("apw2",ax().pw2,"password","new-password",8),el("p",{className:"note",textContent:ax().pwRule}),el("button",{className:"btn",textContent:ax().newpwGo}),msg]);
    f.onsubmit=async e=>{e.preventDefault();const pw=f.querySelector("#apw").value;if(pw!==f.querySelector("#apw2").value)return say(ax().pwMis,1);const pe=pwErr(pw,ME&&ME.email,ME&&ME.nick);if(pe)return say(pe,1);
      const {error}=await fdb.auth.updateUser({password:pw});if(error)return say(authErr(error),1);pwOkUntil=Date.now()+600000;await refreshMe();open("acct","i",ax().newpwOk)};
    panel.append(xBtn(),el("h2",{textContent:ax().newpwT}),f);return}
  if(!ME){
    if(mode==="reset"){const f=el("form",{className:"sform"},[inp("aem",ax().email,"email","email"),el("button",{className:"btn",textContent:ax().resetGo}),msg,el("div",{className:"slinks"},[link(ax().toLogin,()=>open("acct","login"))])]);
      f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector(".btn");b.disabled=true;const {error}=await fdb.auth.resetPasswordForEmail(f.querySelector("#aem").value.trim(),{redirectTo:STORE_URL});b.disabled=false;error?say(authErr(error),1):say(ax().resetSent)};
      panel.append(xBtn(),el("h2",{textContent:ax().resetT}),f);return}
    const join=mode==="join",oauth=el("div",{className:"soauth",hidden:true});
    extProviders().then(x=>{const bs=[["google",ax().withG],["twitter",ax().withX]].filter(([k])=>x[k]).map(([k,lab])=>{const b=el("button",{type:"button",className:"btn ghost wide",textContent:lab});b.onclick=()=>fdb.auth.signInWithOAuth({provider:k,options:{redirectTo:STORE_URL}});return b});
      if(bs.length){oauth.append(el("p",{className:"sor",textContent:ax().or}),...bs);oauth.hidden=false}});
    const ck=(id,lab,req)=>el("label",{className:"sagree2"},[el("input",{type:"checkbox",id,required:!!req}),el("span",{textContent:lab})]);
    const hp=el("input",{name:"website",tabIndex:-1,autocomplete:"off",ariaHidden:"true",style:"position:absolute;left:-9999px;width:1px;height:1px;opacity:0"});/* 봇 걸러내기용 숨은 칸 */
    const f=el("form",{className:"sform"},[inp("aem",ax().email,"email","email"),inp("apw",join?ax().pw8:ax().pw,"password",join?"new-password":"current-password",join?8:0),
      ...(join?[inp("apw2",ax().pw2,"password","new-password",8),el("p",{className:"note",style:"margin:-6px 0 0",textContent:ax().pwRule}),hp,...profileFields({},"j",1),ck("aag",ax().agree,1),ck("aage",ax().age,1),ck("amk",ax().mkt,0),el("details",{},[el("summary",{className:"note",textContent:ax().privT}),el("p",{className:"spriv",textContent:ax().priv}),el("a",{href:"/privacy/",target:"_blank",rel:"noopener",className:"note",textContent:"→ "+(L==="ja"?"個人情報の取り扱い（全文）":L==="en"?"Full privacy policy":"개인정보처리방침 전문")})])]:[]),
      el("button",{className:"btn",textContent:join?ax().goJoin:ax().go}),msg,oauth,el("div",{className:"slinks"},join?[link(ax().toLogin,()=>open("acct","login"))]:[link(ax().toJoin,()=>open("acct","join")),link(ax().forgot,()=>open("acct","reset"))])]);
    f.onsubmit=async e=>{e.preventDefault();const g=i=>f.querySelector("#"+i),b=f.querySelector(".btn"),em=g("aem").value.trim(),pw=g("apw").value;msg.hidden=true;
      if(/@rif-studio\.com$/i.test(em))return say(ax().staffNo,1);
      if(!join){const lk=lockLeft();if(lk)return say(ax().locked(lk),1)}
      b.disabled=true;
      if(join){const pf=readProfile(f,"j"),pe=pfErr(pf)||(pw!==g("apw2").value?ax().pwMis:"")||pwErr(pw,em,pf.nick);if(pe){b.disabled=false;return say(pe,1)}
        if(hp.value){b.disabled=false;f.replaceChildren(el("p",{className:"sguide",textContent:ax().sent(em)}));return}/* 숨은 칸을 채운 건 봇 */
        if(Date.now()-t0<2500){b.disabled=false;return say(ax().slow,1)}
        const {data,error}=await fdb.auth.signUp({email:em,password:pw,options:{data:{nick:pf.nick.slice(0,30),real_name:pf.name,phone:pf.phone,discord:pf.discord,zip:pf.zip,addr:pf.addr,addr2:pf.addr2,marketing:g("amk").checked,agreed:true},emailRedirectTo:STORE_URL}});b.disabled=false;markSeen();
        if(error)return say(authErr(error),1);if(data.user&&data.user.identities&&!data.user.identities.length)return say(ax().exists,1);
        if(data.session){await refreshMe();draw();return open("acct","o",ax().welcome)}f.replaceChildren(el("p",{className:"sguide",textContent:ax().sent(em)}));return}
      const {error}=await fdb.auth.signInWithPassword({email:em,password:pw});b.disabled=false;if(error){lockFail();const lk=lockLeft();return say(lk?ax().locked(lk):authErr(error),1)}
      try{sessionStorage.removeItem("rif-fan-lock")}catch(_){}markSeen();await refreshMe();draw();open("acct")};
    panel.append(xBtn(),el("h2",{textContent:join?ax().join:ax().login}),f);return}
  /* 소셜로 가입했거나 정보가 빠진 회원: 이름 · 휴대폰부터 받아요 */
  if(mode==="fill"&&needFill()){/* 필수 정보나 동의가 빠진 회원(소셜 가입 등)이 마이페이지 안내를 눌렀을 때 */
    const ck2=(id,lab,req)=>el("label",{className:"sagree2"},[el("input",{type:"checkbox",id,required:!!req}),el("span",{textContent:lab})]);
    const f=el("form",{className:"sform"},[el("p",{className:"note",textContent:ax().fillNote}),...profileFields(ME,"f",1),
      ...(ME.agreed?[]:[ck2("fag",ax().agree,1),ck2("fage",ax().age,1),ck2("fmk",ax().mkt,0),el("details",{},[el("summary",{className:"note",textContent:ax().privT}),el("p",{className:"spriv",textContent:ax().priv}),el("a",{href:"/privacy/",target:"_blank",rel:"noopener",className:"note",textContent:"→ /privacy/"})])]),
      el("button",{className:"btn",textContent:ax().save}),msg,el("div",{className:"slinks"},[link("← "+ax().my,()=>open("acct","o"))])]);
    f.onsubmit=async e=>{e.preventDefault();const pf=readProfile(f,"f"),pe=pfErr(pf);if(pe)return say(pe,1);const mkc=f.querySelector("#fmk");
      const {error}=await fdb.rpc("fan_save",{p:{...pf,agree:true,...(mkc?{marketing:mkc.checked}:{})}});if(error)return say(saveErr(error),1);await refreshMe();draw();open("acct","o")};
    panel.append(xBtn(),el("h2",{textContent:ax().fillT}),f);return}
  /* 마이페이지 */
  const doLogout=async()=>{pwOkUntil=0;await fdb.auth.signOut({scope:"local"}).catch(()=>{});ME=null;labels();draw();close()};
  const body=el("div"),tabs=el("div",{className:"stabs"}),tab=mode==="p"||mode==="i"?mode:"o";
  [["o",ax().tabO],["p",ax().tabP],["i",ax().tabI]].forEach(([k,lab])=>{const b=el("button",{type:"button",textContent:lab});b.setAttribute("aria-pressed",String(k===tab));b.onclick=()=>open("acct",k);tabs.append(b)});
  panel.append(xBtn(),el("p",{className:"tag",textContent:"MEMBER"}),el("div",{style:"display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap"},[el("h2",{style:"margin:0",textContent:ax().hi(ME.nick||ME.email)}),(()=>{const b=el("button",{type:"button",className:"btn ghost",style:"padding:7px 14px;font-size:13px",textContent:ax().logout});b.onclick=doLogout;return b})()]),el("div",{className:"sptbox",style:"margin-top:12px"},[el("span",{textContent:ax().ptHave}),el("b",{textContent:won(ME.points)})]),...(needFill()?[el("div",{className:"sguide",style:"margin:12px 0 0;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"},[el("span",{style:"flex:1;min-width:180px",textContent:ax().fillBan}),(()=>{const b=el("button",{type:"button",className:"btn",style:"padding:7px 14px;font-size:13px",textContent:ax().fillGo});b.onclick=()=>open("acct","fill");return b})()])]:[]),msg,tabs,body);
  if(tab==="o"){fdb.rpc("fan_orders").then(({data})=>{const rows=data||[];if(!rows.length){body.append(el("p",{className:"empty",textContent:ax().noOrders}));return}
      rows.forEach(o=>{const c=orderCard(o,o.email,o.name,()=>refreshMe().then(()=>open("acct","o")));c.addEventListener("click",()=>{lookName=o.name},true);/* 결제 때 이 주문의 주문자 이름을 써요 */body.append(c)})})}
  else if(tab==="p"){fdb.rpc("fan_points_log").then(({data})=>{const rows=data||[];if(!rows.length){body.append(el("p",{className:"empty",textContent:ax().noPts}));return}
      body.append(el("ul",{className:"sptl"},rows.map(r=>el("li",{},[el("div",{},[el("span",{textContent:ax().rs[r.reason]||r.reason}),el("small",{textContent:new Date(r.created_at).toLocaleDateString(L==="ko"?"ko-KR":L==="ja"?"ja-JP":"en-US")+(r.order_no?" · "+r.order_no:"")})]),el("b",{className:r.delta<0?"m":"",textContent:(r.delta>0?"+ ":"− ")+won(Math.abs(r.delta))})]))))})}
  else if(needFill()){open("acct","fill")}
  else if(Date.now()>pwOkUntil){/* 내 정보는 비밀번호를 한 번 더 확인하고 보여 줘요 */
    fdb.auth.getSession().then(({data})=>{const u=data.session&&data.session.user,pv=(u&&u.app_metadata&&u.app_metadata.providers)||[];
      if(!u)return open("acct","login");
      if(!pv.includes("email")){pwOkUntil=Date.now()+600000;return open("acct","i")}/* 구글로만 가입한 계정은 비밀번호가 없어요 */
      const pi=el("input",{type:"password",id:"ipw",autocomplete:"current-password",required:true});
      const f=el("form",{className:"sform"},[el("p",{className:"note",textContent:ax().pwAsk}),el("label",{},[el("span",{textContent:ax().pw}),pi]),el("button",{className:"btn",textContent:ax().pwGo}),el("div",{className:"slinks"},[link(ax().forgot,async()=>{const {error}=await fdb.auth.resetPasswordForEmail(ME.email,{redirectTo:STORE_URL});error?say(authErr(error),1):say(ax().resetSent)})])]);
      f.onsubmit=async e=>{e.preventDefault();const lk=lockLeft();if(lk)return say(ax().locked(lk),1);const b=f.querySelector(".btn");b.disabled=true;
        const {error}=await fdb.auth.signInWithPassword({email:ME.email,password:pi.value});b.disabled=false;
        if(error){lockFail();const l2=lockLeft();pi.value="";return say(l2?ax().locked(l2):authErr(error),1)}
        pwOkUntil=Date.now()+600000;open("acct","i")};
      body.append(f);pi.focus()})}
  else{const fl=(id,lab,v,ac)=>el("label",{},[el("span",{textContent:lab}),el("input",{id,value:v||"",autocomplete:ac||"off",maxLength:200})]);
    const mk=el("input",{type:"checkbox",id:"imk",checked:!!ME.marketing});
    const f=el("form",{className:"sform"},[el("label",{},[el("span",{textContent:ax().email}),el("input",{value:ME.email,disabled:true})]),...profileFields(ME,"i",1),
      el("label",{className:"sagree2"},[mk,el("span",{textContent:ax().mkt})]),el("button",{className:"btn",textContent:ax().save})]);
    f.onsubmit=async e=>{e.preventDefault();const pf=readProfile(f,"i"),pe=pfErr(pf);if(pe)return say(pe,1);const {error}=await fdb.rpc("fan_save",{p:{...pf,marketing:mk.checked}});if(error)return say(saveErr(error),1);await refreshMe();say(ax().saved)};
    const out=link(ax().logout,doLogout),pw=link(ax().chpw,()=>open("acct","newpw"));
    const lv=link(ax().leave,async()=>{if(!confirm(ax().leaveQ))return;const {error}=await fdb.rpc("fan_withdraw");if(error)return say(ax().fail,1);await fdb.auth.signOut({scope:"local"}).catch(()=>{});ME=null;labels();draw();close();alert(ax().left)});
    body.append(f,el("div",{className:"slinks",style:"margin-top:18px"},[out,pw,lv]))}
}
acctBtn.onclick=()=>open("acct");
/* 메일의 비밀번호 재설정 링크로 들어오면 새 비밀번호 화면을 열어요. 다른 탭에서 로그인/로그아웃해도 맞춰요 */
fdb.auth.onAuthStateChange(ev=>{setTimeout(async()=>{if(ev==="PASSWORD_RECOVERY"){await refreshMe();open("acct","newpw")}else if(ev==="SIGNED_IN"||ev==="SIGNED_OUT"){const had=!!ME;await refreshMe();if(had!==!!ME)draw();if(ME)markSeen();if(!ME)pwOkUntil=0;if(!had&&needFill()&&sheet.hidden)open("acct","o")}},0)});
cartBtn.onclick=()=>open("cart");lookBtn.onclick=()=>open("look");

async function load(){
  myCC();/* 접속 나라 확인을 미리 시작해 둬요 (해외 판매가 적용 여부를 정할 때 써요) */
  /* 예전에 직원 저장소로 로그인된 팬 계정이 남아 있으면 이 브라우저에서만 지워요 */
  try{const ss=(await db.auth.getSession()).data.session;if(ss&&!/@rif-studio\.com$/i.test(ss.user.email||""))await db.auth.signOut({scope:"local"})}catch(_){}
  /* 숨김(준비 중) 상품은 대표와 인트라넷에 가입한 사원에게만 미리보기로 보여요 */
  /* 비공개(draft) 상품 미리보기 · 테스트 주문은 대표 계정만 */const adm=await isAdmin().catch(()=>false);await refreshMe();let pq=db.from("store_products").select("*");if(!adm)pq=pq.neq("status","draft");
  const [a,b]=await Promise.all([pq.order("sort").order("created_at",{ascending:false}),db.from("store_settings").select("*").eq("id",1).maybeSingle()]);
  P0=(a.data||[]).filter(p=>adm||p.status!=="draft");S=(b&&b.data)||{};PREV=adm&&P0.some(p=>p.status==="draft");
  /* 가격표(국내 · 해외) 정하기: 접속 나라를 1.5초까지 기다리고, 그 뒤에 알게 되면 다시 그려요 */
  {let got=false;const c=ovM()>0?await Promise.race([myCC().then(x=>{got=true;return x}),new Promise(r=>setTimeout(()=>r(""),1500))]):"";setRegion(c);
    if(!got)myCC().then(x=>{const was=OVS;setRegion(x);if(was!==OVS&&ovM()>0){draw();cartBadge();if(!sheet.hidden)close()}})}
  /* 패키지에 적힌 담당들의 채널 작품 (최신 순) */
  const pages=[...new Set(P.filter(isPack).flatMap(p=>p.pack.parts.flatMap(pt=>(pt.who||[]).map(w=>w.page))).filter(Boolean))];IT={};
  if(pages.length)try{const {data}=await db.from("items").select("page,kind,url,caption,section,created_at").in("page",pages).order("created_at",{ascending:false});(data||[]).forEach(i=>(IT[i.page]=IT[i.page]||[]).push(i))}catch(_){}
  draw();cartBadge();
  const id=new URLSearchParams(location.search).get("p"),p=id&&P.find(x=>x.id===id);if(p&&sheet.hidden)open("detail",p)}
document.addEventListener("rif:lang",()=>{L=lng();t=T[L];setRegion(CC);labels();draw();if(!sheet.hidden)close()});
labels();load().then(ppReturn).then(cancelLink)})();
