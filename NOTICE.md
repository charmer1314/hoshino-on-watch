# 素材与署名 / Artwork notice

本插件是《蔚蓝档案》角色 **小鸟游星野（小鳥遊ホシノ / Takanashi Hoshino）** 的本地主题二创。角色及相关作品的名称与形象权利归其各自权利人所有；本插件与权利方无关联，也不代表官方。

## 壁纸

以下文件取自用户提供的 `星野美图` 图包，经 `scripts/build-wallpapers.py` 合成（右对齐、左侧雾化与底色渐隐、顶部/底部轻微色罩）。合成过程不擦除原图上的签名或水印；原始文件保持不动。

| 运行时文件 | 用户图包中的源文件 | 备注 |
| --- | --- | --- |
| `light-desert.webp` | `小鸟游星野 (185).jpg` | 阿拜多斯夕阳与列车 |
| `light-desk.webp` | `AI_1794740872500.png` | 课桌午睡 |
| `light-rooftop.webp` | `AI_1793725889429.png` | 天台黄昏；原图含 YUMO 签名 |
| `dark-city.webp` | `小鸟游星野 (177).jpg` | 星夜城市与霓虹光环 |
| `dark-shore.webp` | `AI_1792307104575.png` | 星海边 |
| `dark-festival.webp` | `AI_1788628442302.png` | 祭典灯火；原图含 Xenomorph 签名 |

用户图包可能包含 AI 生成图像、网络收集图像与二创图像；其具体作者、许可与再分发条件未在本次制作中逐一核实。因此：

- 本插件按**用户本机私人使用**制作，不声称拥有这些插画的著作权，也不自动授予任何再分发许可。
- 公开分发、商用或上传到插件市场前，请先确认每张原图的授权，并保留原作者的署名与许可要求。
- 本插件不包含任何把第三方图片改作官方素材或冒充官方的意图。

## Q 版装饰

`assets/chibi/chibi-art.webp` 由用户图包中的 `1780417811282.png`（透明背景全身 Q 版星野）裁切、缩放而来：保留头部、光环、手臂与上半身，作为输入栏工具行中的 Q 版伴随装饰（28px）和空白新会话的标题标记（34px）。该文件通过 `scripts/build-chibi.py` 以 data URI 形式内嵌到 `assets/runtime/skin.css`，因此运行时不需要额外的 Host 资源请求。源图 SHA-256 为 `19165d4ab7b78978a5faca60b327b61fa82dc79e2fbfffc9dfa6c06463fd0a8c`；原图保持不变，请在公开分发前确认该图的使用权限。

## Live2D 桌宠

桌宠模型来自用户提供的目录 `D:\07-下载与文件\星野live2d`。该目录中的原始文件保持不动；插件包内只包含经 `scripts/build-live2d-pet.py` 生成或改名的运行时副本：

| 运行时文件 | 来源 | 修改 |
| --- | --- | --- |
| `assets/live2d/model/hoshino.moc3` | `星野.moc3` | 改名；模型数据未改 |
| `assets/live2d/model/hoshino.physics3.json` | `星野.physics3.json` | 改名 |
| `assets/live2d/model/hoshino.cdi3.json` | `星野.cdi3.json` | 改名 |
| `assets/live2d/model/textures/texture_00.png` … `texture_03.png` | `星野.4096/texture_00.png` … `texture_03.png` | 由 4096×4096 缩小为 2048×2048，RGBA |
| `assets/live2d/model/expressions/*.exp3.json` | 原模型的 `*.exp3.json` 表情文件 | 去掉原服装切换，改为合并校服参数；表情名改为 `happy`、`starry` 等英文名 |
| `assets/live2d/model/hoshino.model3.json` | 根据上述文件重新生成 | 只列出本插件使用的 15 个表情，并加入 `EyeBlink` 参数组以启用自动眨眼 |

表情映射如下（均为「原表情 + 校服参数」）：`happy` ← `n,n`；`starry` ← `星星`；`surprised` ← `0.0`；`blank` ← `1.1`；`sleepy` ← `-.-`；`tease` ← `v.v`；`sad` ← `t.t`；`cry` ← `哭`；`dizzy` ← `晕`；`egg` ← `荷包蛋`；`wink` ← `rmouce`；`wince` ← `lmouce `；`tears` ← `眼泪`；`mouth` ← `mouth`；`idle` 只包含校服参数。校服参数为 `Param38 = -1`、`Param45 = -1`，对应原模型的「换装1」。原 `.vtube.json`、原始 4K 贴图和原表情文件不随插件分发。原模型目录中未发现作者署名、许可文件或 README；当前仅按用户本机私人使用处理，公开分发、商用或上传到插件市场前，请先确认模型作者与再分发授权。

`assets/live2d/hoshino.png` 与 `assets/live2d/hoshino-avatar.png` 是由同一模型/查看页渲染得到的透明静态帧：前者供内置余额挂件的角色命中、菜单与加载回退使用，后者供角色菜单头像使用。它们不是另行绘制的角色；权限说明与原模型相同。内置余额挂件不再单独携带一份模型，而是与桌宠共用这里的查看页、模型与第三方运行时。

### 第三方运行时

桌宠查看页随包附带以下未修改的第三方文件，许可文本位于 `assets/live2d/vendor/licenses/`：

| 文件 | 版本与许可 |
| --- | --- |
| `assets/live2d/vendor/pixi.min.js` | [PIXI.js](https://pixijs.com/) 6.5.10，MIT；许可文件为 `pixi.js.LICENSE` |
| `assets/live2d/vendor/cubism4.min.js` | [pixi-live2d-display](https://github.com/guansss/pixi-live2d-display) 0.4.0，MIT；许可文件为 `pixi-live2d-display.LICENSE` |
| `assets/live2d/vendor/live2dcubismcore.min.js` | [Live2D Cubism Core](https://www.live2d.com/sdk/cubism/) v5，Live2D Proprietary Software License；许可文件为 `live2dcubismcore.LICENSE.md`，可再分发文件清单为 `live2dcubismcore.RedistributableFiles.txt` |

`assets/live2d/viewer.html` 与 `assets/live2d/viewer.js` 为本插件新写的模型查看页；它只负责模型显示、表情切换、自动眨眼/呼吸与 `postMessage` 接口，不包含第三方皮肤插件的代码或素材。

## 内置余额挂件

从 1.1.0 起，本包在 `vendor/dsh-whale-widget/` 内置了 [DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget) 0.4.3 的本地二开副本，并把它作为本皮肤 Host 插件的一部分加载：

- **代码许可**：上游代码按 MIT 许可发布，许可文本见 `vendor/dsh-whale-widget/LICENSE`。本副本的主要改动是嵌入同一皮肤 bundle、与皮肤共用 Hoshino Live2D 查看页和模型、版本号随皮肤 1.1.0、停用独立的 npm 更新检查，以及增加与皮肤设置联动的隐藏/显示桥接。
- **美术与音效**：上游 `vendor/dsh-whale-widget/assets/` 下的鲸鱼图、动图、音效等**不属 MIT**；其来源、许可范围与权利主张说明见 `vendor/dsh-whale-widget/PROVENANCE.md`，按原样随包分发，仅用于运行本挂件。
- **不得与独立插件同时启用**：1.1.0 的余额挂件已内置在皮肤 bundle 中。若同时启用独立的 `dsh-whale-widget` 插件，两者会注册同名 `/dsh-whale/*` 路由并发生冲突；请只保留本插件。
- **数据访问**：挂件通过 DSH 的账户/凭据服务读取 DeepSeek 余额、今日/周期用量与会话消耗等数据；主题桌宠的本地台词不参与其中。相关凭据只在挂件 Host 侧使用，不会被发送给桌宠或主题 UI。

## 图标与代码

`assets/plugin-icon.png` 与 `assets/plugin-icon.svg` 为依据星野三层光环与异色瞳特征新绘的原创图形，不含官方标志。本插件新增的主题、桌宠、设置与集成代码（`lib/`、`assets/runtime/skin.css`、`assets/live2d/viewer.*` 与生成脚本，含 `scripts/build-live2d-pet.py`）由本次制作编写；内置余额挂件的上游代码与素材单列在 `vendor/dsh-whale-widget/`，许可见其上节。除该 vendored 目录与第三方运行时外，没有从其他皮肤插件复制代码或素材。第三方运行时只以原始文件形式随包附带，并保留各自的许可文本。

## 参考

角色设定参考（光环、左蓝右金异色瞳、鲸鱼等原始设定）：

- 百度百科「小鸟游星野」：<https://baike.baidu.com/item/%E5%B0%8F%E9%B8%9F%E6%B8%B8%E6%98%9F%E9%87%8E/62839163>
- 萌娘百科「小鳥遊星野」：<https://moegirl.icu/%E5%B0%8F%E9%B8%9F%E6%B8%B8%E6%98%9F%E9%87%8E>
