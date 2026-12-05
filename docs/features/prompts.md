# NovelAI V4.5 / V5 提示词实用速查

NovelAI V4.5 与 V5 采用自然语言 + Danbooru 标签混合理解，且引入了更精确的**数字权重语法**与**多角色分区控制**。掌握以下几条核心语法就能让出图质量大幅提升。

## 一、权重语法（加强与减弱）

### 1. 推荐：数字权重语法 `倍率::标签::`

这是 V4 / V4.5 / V5 最直观、最好控的权重写法：

- **增强权重**：`1.3::cherry blossoms::`、`1.5::silver hair, glowing eyes::`（通常建议在 `1.1 ~ 1.8` 之间，超过 `2.5` 容易画面过曝崩坏）。
- **减弱权重**：`0.7::rain::`、`0.5::blurry background::`。
- **🔥 负权重（强烈推荐，V5 Medium 节约模式必备）**：`-2::hat::`、`-3::watermark, text::`。
  - 使用 **V5 Medium 节约模式** 时不支持单独填写负面提示词框，直接在正面提示词末尾用 `-2::不想要的元素::` 即可精准排除！

### 2. 传统括号语法（依然兼容）

- `{标签}`：每套一层大括号约增强 `1.05×`（如 `{{masterpiece}}`）
- `[标签]`：每套一层方括号约减弱 `0.95×`（如 `[[simple background]]`）

---

## 二、提示词推荐结构（自然语言 + 标签混写）

V4.5 / V5 不需要像旧版模型一样堆砌几十个“画质咒语”，**结构清晰、主次分明**比堆词有效得多：

```text
[人数与主体], [角色外貌与服饰], [动作与神态], [场景与光影], [构图与视角], [画风/质量词]
```

**示例**：

```text
1girl, solo, silver long hair, red eyes, wearing a white sailor uniform with navy ribbon,
holding a transparent umbrella on a rainy cherry blossom street at dusk, warm paper lanterns,
soft rim lighting, upper body, looking at viewer, gentle smile,
very aesthetic, masterpiece, no text
```

---

## 三、多角色分区控制（Character Prompts）

在星绘网页或支持的客户端中画双人/多人图时，**不要把两个人的发色、衣服全混在主提示词里**（极易串色），应使用 **Character Prompts（角色分区）**：

1. **主提示词（Base Prompt）**：写整体人数（如 `2girls`）、共同环境（如 `cafe, afternoon sunlight`）、构图与画风。
2. **角色 1 提示词**：写 `girl, blonde hair, blue dress, holding coffee cup`，并指定画面位置（如左侧）。
3. **角色 2 提示词**：写 `girl, black short hair, red cardigan, reading a book`，并指定画面位置（如右侧）。
4. **互动写法**：使用 `source#` / `target#`（例如角色 1 写 `source#hugging`，角色 2 写 `target#hugging`）可以明确谁对谁做出互动动作。

---

## 四、日常省心参数参考

| 参数项 | 推荐设置 | 说明 |
| --- | --- | --- |
| **分辨率** | `832×1216`（竖）/ `1216×832`（横）/ `1024×1024`（方） | 全部处于 1MP 小图免费/体力档内，构图最稳 |
| **步数 (Steps)** | 标准 V5 / V4.5 设 `28`；V5 Medium 固定 `14` | 标准模式扣 1 张体力，直接拉满 28 步最划算 |
| **提示词相关性 (CFG / Scale)** | `4.5 ~ 6.0` | 太高会导致线条生硬、色彩过饱和 |
| **采样器 (Sampler)** | `Euler Ancestral`（通用万金油）或 `DPM++ 2M SDE` | V5 Medium 固定为 `Euler Ancestral` |
| **负面提示词 (UC)** | 使用官方 **Heavy** 或 **Light** 预设即可 | 无需手写冗长负面咒语 |
