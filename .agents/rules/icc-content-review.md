# 送审与内容口径

## 文案源

- 唯一文案源：`../文案/官网文案.md` → `src/content/site.json`
- 改展示文案必须两边同步
- 上线前：`npm run validate:content` 或执行 skill `icc-site-review`

## 品牌

- 主标：根技术与智能安全协会
- 不用 ICC 作主标；奖项名含 ISCC 等缩写除外

## 隐私与肖像

- 成员仅公开 `name` + `role`（+ `dept`）
- 禁止班级、性别、联系方式、简历材料上线
- 含人脸配图须肖像授权或模糊
- 禁止把「肖像授权待确认」写进线上可见文案
- `site.json` 不得残留「待确认」类发布阻断 note

## 口径与占位

- 不写死冲突的奖项总数（18 vs 19）
- 二维码 / Logo 占位不得当作最终发布稿
- 有 ICP 备案号再在页脚展示；无号不强行加备案页

## 发布前

按 `.agents/skills/icc-site-review/checklist.md` 自检。
