#!/usr/bin/env python3
"""인트라넷 구역 페이지 만들기.

intranet/index.html 을 그대로 베껴 intranet/orders/index.html 과 intranet/erp/index.html 을 만든다.
다른 점은 <base href="/intranet/"> 한 줄뿐이다 (스크립트 · 스타일 · 그림 주소가 인트라넷 폴더 기준으로 풀리게).
어느 구역인지는 페이지 안의 스크립트가 주소를 보고 정한다 (intranet/zone.js).

intranet/index.html 을 고친 뒤에는 꼭 다시 돌린다:
    python3 .github/scripts/zones.py          # 만들기
    python3 .github/scripts/zones.py --check  # 어긋났는지만 확인 (어긋나면 종료 코드 1)
"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'intranet', 'index.html')
ZONES = ('orders', 'erp')
MARK = '<head><meta charset="utf-8">'


def build():
    s = open(SRC, encoding='utf-8').read()
    if s.count(MARK) != 1:
        sys.exit('intranet/index.html 의 <head> 시작 부분이 예상과 달라요')
    return s.replace(MARK, MARK + '<base href="/intranet/">')


def main():
    want, bad = build(), []
    for z in ZONES:
        p = os.path.join(ROOT, 'intranet', z, 'index.html')
        have = open(p, encoding='utf-8').read() if os.path.exists(p) else None
        if have != want:
            bad.append('intranet/%s/index.html' % z)
            if '--check' not in sys.argv:
                os.makedirs(os.path.dirname(p), exist_ok=True)
                open(p, 'w', encoding='utf-8').write(want)
    if '--check' in sys.argv:
        if bad:
            print('구역 페이지가 intranet/index.html 과 어긋나 있어요: ' + ', '.join(bad))
            sys.exit(1)
        print('구역 페이지가 맞아요')
    else:
        print('만들었어요: ' + (', '.join(bad) if bad else '(바뀐 것 없음)'))


if __name__ == '__main__':
    main()
