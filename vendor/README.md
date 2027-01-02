# vendor：App 用到的外部函式庫（放在自己的倉庫，不靠外部 CDN）

| 檔案 | 來源 | 版本 | 授權 | 用在哪 |
|---|---|---|---|---|
| anime-4.5.0.min.js | juliangarnier/anime | 4.5.0 | MIT | 全 App 動畫 |
| three-r128.min.js | mrdoob/three.js | r128 | MIT | 小卡、專輯、燈海、應援棒、餐車 3D |
| gltf-loader-r128.js | mrdoob/three.js（examples/js） | r128 | MIT | 應援棒：讀 .glb 模型檔 |
| （寫在 index.html 裡） | ashima/webgl-noise | — | MIT（webgl-noise-LICENSE） | 珠光卡、燈海的 noise |
| mediabunny/ | Vanilagy/mediabunny | 1.65.2（TypeScript 編譯成 ES 模組） | MPL-2.0（mediabunny/LICENSE） | 影片壓縮、封面、取出聲音 |
| konva/ | konvajs/konva | 10.9.1（TypeScript 編譯成 ES 模組） | MIT（konva/LICENSE） | 簽售簽名板 |
| planck-1.6.0.js | piqnt/planck.js | 1.6.0 | MIT（planck-LICENSE.txt） | 彩紙物理 |
| auto-animate-0.10.2.js | formkit/auto-animate | 0.10.2（TypeScript 編譯成一般 script，掛在 window.autoAnimate） | MIT（auto-animate-LICENSE） | SNS 原地增減的區塊自動補過場 |
| split-type-0.3.4.js | lukePeavey/SplitType | 0.3.4（ES 模組合成一般 script，掛在 window.SplitType） | ISC | 演唱會排字提示一個字一個字彈出 |
| meshopt_simplifier-1.3.js | zeux/meshoptimizer | 1.3 | MIT（meshoptimizer-LICENSE.md） | 應援棒模型減面 |
