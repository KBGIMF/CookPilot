export type Ingredient = [string, number, string]
export type Action = [string, number, string]
export interface Dish {
  id: string
  name: string
  category: string
  hold: number
  ingredients: Ingredient[]
  prep: Action
  finish: Action
  tool?: 'rice' | 'cold'
}
export const dishes: Dish[] = [
  {
    id: 'ribs',
    name: '红烧排骨',
    category: '荤菜',
    hold: 20,
    ingredients: [
      ['切块排骨', 500, '克'],
      ['姜', 10, '克'],
      ['生抽', 20, '毫升'],
      ['糖', 8, '克'],
      ['油', 8, '毫升'],
    ],
    prep: [
      '准备排骨和调料',
      8,
      '使用已切小块的排骨，吸干表面水分。姜切片，备好调味料。生肉用独立砧板，接触后洗手。',
    ],
    finish: [
      '检查熟度，收汁盛盘',
      4,
      '检查最厚处已彻底熟透且软烂，未熟请加水续炖。确认熟透再开大火翻动收汁，关火盛出。',
    ],
  },
  {
    id: 'egg',
    name: '番茄炒蛋',
    category: '荤菜',
    hold: 8,
    ingredients: [
      ['番茄', 2, '个'],
      ['鸡蛋', 3, '个'],
      ['油', 12, '毫升'],
      ['盐', 2, '克'],
    ],
    prep: [
      '切番茄，打散鸡蛋',
      6,
      '洗净番茄，去蒂切小块。鸡蛋打入另一只碗，搅匀。接触蛋壳后洗手，暂不用的蛋液冷藏。',
    ],
    finish: [
      '炒香鸡蛋和番茄',
      6,
      '热锅加油，炒蛋至凝固后盛出。炒软番茄至出汁，倒回鸡蛋加盐翻炒至全熟。关火盛出。',
    ],
  },
  {
    id: 'greens',
    name: '清炒时蔬',
    category: '素菜',
    hold: 3,
    ingredients: [
      ['青菜', 300, '克'],
      ['蒜', 6, '克'],
      ['油', 8, '毫升'],
      ['盐', 2, '克'],
    ],
    prep: ['洗净青菜，沥干备用', 6, '摘去老叶，逐片洗净，沥干水分。菜梗与叶片分开放，蒜切末。'],
    finish: ['大火清炒时蔬', 4, '热锅加油炒香蒜末，先下菜梗，略软后加菜叶。炒熟加盐，关火装盘。'],
  },
  {
    id: 'rice',
    name: '电饭煲米饭',
    category: '主食',
    hold: 35,
    tool: 'rice',
    ingredients: [['大米', 150, '克']],
    prep: [
      '淘米，启动电饭煲',
      4,
      '淘洗大米，按电饭煲内胆刻度加水。启动煮饭程序，核对设备显示的时间。',
    ],
    finish: [
      '检查米饭，确认保温',
      1,
      '按设备说明确认煮饭已结束，可安全开盖后再检查熟度。保持保温至开饭。',
    ],
  },
  {
    id: 'potato',
    name: '酸辣土豆丝',
    category: '素菜',
    hold: 6,
    ingredients: [
      ['土豆', 300, '克'],
      ['干辣椒', 2, '个'],
      ['醋', 10, '毫升'],
      ['盐', 2, '克'],
      ['油', 10, '毫升'],
    ],
    prep: ['切丝并冲去淀粉', 8, '土豆去皮切细丝，用清水冲去表面淀粉后沥干。干辣椒剪段。'],
    finish: [
      '翻炒酸辣土豆丝',
      5,
      '热油放入干辣椒，加入土豆丝翻炒至熟。沿锅边淋醋，加盐炒匀后关火盛盘。',
    ],
  },
  {
    id: 'cucumber',
    name: '凉拌黄瓜',
    category: '凉菜',
    hold: 15,
    tool: 'cold',
    ingredients: [
      ['黄瓜', 2, '根'],
      ['蒜', 8, '克'],
      ['醋', 10, '毫升'],
      ['生抽', 10, '毫升'],
      ['小米椒', 1, '个'],
    ],
    prep: [
      '洗净黄瓜，拍松切段',
      4,
      '使用洁净的熟食砧板和刀具。黄瓜洗净后拍松切段，蒜切末，小米椒切圈。',
    ],
    finish: ['拌匀黄瓜和料汁', 2, '把生抽、醋、蒜末和小米椒拌匀，淋在黄瓜上翻拌，装盘即食。'],
  },
  {
    id: 'pork',
    name: '青椒肉丝',
    category: '荤菜',
    hold: 8,
    ingredients: [
      ['猪里脊', 200, '克'],
      ['青椒', 150, '克'],
      ['生抽', 12, '毫升'],
      ['淀粉', 5, '克'],
      ['油', 10, '毫升'],
    ],
    prep: [
      '备好青椒与肉丝',
      9,
      '先洗切青椒。另用生肉砧板切里脊，拌入淀粉和生抽冷藏入味，清洁双手和用具。',
    ],
    finish: [
      '滑炒肉丝和青椒',
      7,
      '热锅加油，下肉丝划散炒熟，再加入青椒翻炒。检查肉丝彻底熟透，关火盛出。',
    ],
  },
  {
    id: 'soup',
    name: '紫菜蛋花汤',
    category: '汤羹',
    hold: 12,
    ingredients: [
      ['紫菜', 5, '克'],
      ['鸡蛋', 1, '个'],
      ['水', 500, '毫升'],
      ['盐', 2, '克'],
      ['葱', 5, '克'],
    ],
    prep: ['准备紫菜和蛋液', 3, '紫菜按包装说明处理，葱切碎，鸡蛋打散。接触生蛋后清洁双手。'],
    finish: [
      '烧水，煮紫菜蛋花汤',
      8,
      '加水烧开，下紫菜煮透，缓慢淋入蛋液。重新煮沸至蛋花全熟，加盐和葱，关火盛出。',
    ],
  },
  {
    id: 'tofu',
    name: '家常豆腐',
    category: '素菜',
    hold: 10,
    ingredients: [
      ['老豆腐', 300, '克'],
      ['葱', 5, '克'],
      ['生抽', 12, '毫升'],
      ['油', 12, '毫升'],
      ['水', 80, '毫升'],
    ],
    prep: ['豆腐切片，葱切段', 4, '豆腐切成厚度均匀的小片，吸干表面水分。葱洗净切段。'],
    finish: [
      '煎香豆腐，焖至入味',
      9,
      '热锅加油，下豆腐煎至两面金黄。加生抽和水焖熟，撒葱收汁，关火盛盘。',
    ],
  },
]
export const dish = (id: string) => dishes.find((d) => d.id === id)!
export function ingredients(ids: string[], n: number) {
  const list = new Map<string, Ingredient>()
  for (const id of ids)
    for (const [name, num, unit] of dish(id).ingredients) {
      const a = list.get(name) ?? [name, 0, unit]
      a[1] += Math.ceil((num * n) / 2)
      list.set(name, a)
    }
  return [...list.values()]
}
export function amounts(id: string, n: number) {
  return ingredients([id], n)
    .map(([a, b, c]) => a + ' ' + b + c)
    .join(' · ')
}
export function duration(d: Dish, n: number) {
  return (
    d.prep[1] +
    prepExtra(d, n) +
    d.finish[1] +
    extra(d, n) +
    (d.id === 'ribs' ? 42 : d.id === 'rice' ? 25 : d.id === 'pork' ? 5 : 0)
  )
}
export const prepExtra = (d: Dish, n: number) => (n > 2 && !d.tool ? 2 : 0)
export const extra = (d: Dish, n: number) => (n > 2 && !d.tool && d.id !== 'ribs' ? d.finish[1] : 0)
