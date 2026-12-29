# 贡献一道家常菜

在 `src/recipes.ts` 按 `Dish` 类型添加。基准为两人份。常规炒菜只需要备料与烹饪两个动作。

```ts
{
  id: 'example',
  name: '示例菜',
  category: '素菜',
  hold: 5,
  ingredients: [['食材', 300, '克']],
  prep: ['处理食材', 4, '写清清洗、切配与用量。'],
  finish: ['炒熟盛盘', 5, '写清步骤、熟度判断与关火。']
}
```

时间以分钟计。hold 是口感等待建议。tool 留空表示占用锅和灶，cold 代表无需加热。大份快炒会拆成两批。请检查份量取整与设备容量。多段炖煮、腌制、独立设备需要在 `src/engine.ts` 的步骤生成器中添加或复用专用规则，并核对卡片总时间。

当前图片是 3 × 3 图集，新增菜品须扩展 Photo 与图片资源映射。保持已有 ID 和顺序稳定。在 CONTENT_LICENSE.md 补充来源和测试记录。至少运行 `npm run validate:recipes` 与 `npm test`。
