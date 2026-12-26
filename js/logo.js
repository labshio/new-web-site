/**
 * ロゴマークのアニメーション
 *
 * マークにカーソルを合わせるたびに、PATTERNS からランダムに1つ選んで再生する。
 * 線を動かす順番と向きもランダム。同じパターンは2回続けて出ない。
 *
 * パターンを減らす: PATTERNS の該当部分を消す
 * 速さを変える    : 各パターンの duration（1本が動く時間）と stagger（隣の線とのずれ）を変える（単位はミリ秒）
 */
(function () {
    // 線の一部だけを見せる（線の左下を 0、右上を 100 とした from〜to の範囲）
    const part = (from, to) => ({
        strokeDasharray: `${to - from} 200`,
        strokeDashoffset: `${-from}`,
    });

    // 線の向きに length 倍、太さ方向に width 倍する
    const stretch = (length, width) => ({
        transform: `rotate(-45deg) scale(${length}, ${width}) rotate(45deg)`,
    });

    // dir は 1 または -1（毎回ランダム）、i は線の番号（左から 0〜8）
    const PATTERNS = {
        // 斜めに流れて抜け、反対側から入ってくる
        flow: {
            duration: 750, stagger: 50,
            keyframes: dir => [
                { strokeDasharray: '100 100', strokeDashoffset: '0' },
                { strokeDasharray: '100 100', strokeDashoffset: `${-200 * dir}` },
            ],
        },
        // 1本おきに逆向きに流れる
        cross: {
            duration: 900, stagger: 20,
            keyframes: (dir, i) => PATTERNS.flow.keyframes(i % 2 ? dir : -dir),
        },
        // 1本ずつ、その場で半回転する
        spin: {
            duration: 800, stagger: 60,
            keyframes: dir => [
                { transform: 'rotate(0deg)' },
                { transform: `rotate(${180 * dir}deg)` },
            ],
        },
        // 全部の線がそろって1回転する
        turn: {
            duration: 1200, stagger: 0,
            keyframes: dir => [
                { transform: 'rotate(0deg)' },
                { transform: `rotate(${360 * dir}deg)` },
            ],
        },
        // 中心に向かって縮み、少し伸びすぎてから戻る
        elastic: {
            duration: 900, stagger: 45,
            keyframes: () => [
                stretch(1, 1),
                { ...stretch(0.12, 1), offset: 0.4 },
                { ...stretch(1.15, 1), offset: 0.75 },
                stretch(1, 1),
            ],
        },
        // 端に向かって消え、同じ端から描き直される
        draw: {
            duration: 900, stagger: 45,
            keyframes: dir => [
                part(0, 100),
                dir > 0 ? part(0, 0) : part(100, 100),
                part(0, 100),
            ],
        },
        // 太さが波のように伝わる
        wave: {
            duration: 600, stagger: 70,
            keyframes: () => [stretch(1, 1), stretch(1, 2.1), stretch(1, 1)],
        },
    };

    // 線を動かす順番（戻り値が小さい線ほど先に動く）
    const ORDERS = [
        i => i,                 // 左から
        i => 8 - i,             // 右から
        i => Math.abs(i - 4),   // 中央から外へ
        i => 4 - Math.abs(i - 4), // 外から中央へ
    ];

    const pick = list => list[Math.floor(Math.random() * list.length)];

    let last = null;
    let playing = false;

    function play(mark, name) {
        const pattern = PATTERNS[name];
        const dir = pick([1, -1]);
        const order = pick(ORDERS);

        playing = true;
        const animations = Array.from(mark.querySelectorAll('path')).map((line, i) =>
            line.animate(pattern.keyframes(dir, i), {
                duration: pattern.duration,
                delay: order(i) * pattern.stagger,
                easing: 'ease-in-out',
            })
        );
        Promise.allSettled(animations.map(a => a.finished)).then(() => {
            playing = false;
        });
    }

    // ヘッダーは後から読み込まれるため、document 側で受け取る
    document.addEventListener('pointerover', function (e) {
        const mark = e.target.closest && e.target.closest('.logo-mark');
        if (!mark || mark.contains(e.relatedTarget)) return;    // マークに入った瞬間だけ
        if (playing || e.pointerType !== 'mouse') return;       // 再生中は最後まで待つ
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        last = pick(Object.keys(PATTERNS).filter(name => name !== last));
        play(mark, last);
    });
})();
