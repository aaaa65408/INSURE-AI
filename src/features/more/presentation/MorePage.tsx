import { Link } from 'react-router-dom';
import { routes } from '@shared/navigation/routes';
import { Icon, type IconName } from '@shared/ui/Icon';
import '@features/more/presentation/more.css';

interface MoreItem {
  label: string;
  description: string;
  to: string;
  icon: IconName;
}

const GROUPS: { title: string; items: MoreItem[] }[] = [
  {
    title: '查詢工具',
    items: [
      { label: '商品比較', description: '並排比較保障、等待期間與除外責任', to: routes.compare, icon: 'scale' },
      { label: '醫療知識', description: '疾病、手術與醫療代碼對照', to: routes.medical(), icon: 'stethoscope' },
      { label: '法規查詢', description: '保險法規條文與條號定位', to: routes.regulations, icon: 'law' },
    ],
  },
  {
    title: '我的資料',
    items: [
      { label: '文件管理', description: '上傳文件並查看 OCR 與審核狀態', to: routes.documents, icon: 'folder' },
      { label: '我的收藏', description: '收藏的條款、商品、AI 回答與比較', to: routes.favorites, icon: 'star' },
      { label: '最近查詢', description: '查看過的商品、條款與理賠分析', to: routes.recent, icon: 'clock' },
    ],
  },
  {
    title: '設定',
    items: [
      { label: '通知', description: 'OCR 結果、審核結果與系統公告', to: routes.notifications, icon: 'bell' },
      { label: '個人設定', description: '顯示名稱、外觀、字體大小與資料來源', to: routes.settings, icon: 'settings' },
    ],
  },
];

/** 更多: grouped list of the features that are not on the bottom navigation. */
export function MorePage() {
  return (
    <div className="page">
      {GROUPS.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <h2 className="more__group">{group.title}</h2>
          <ul className="list">
            {group.items.map((item) => (
              <li key={item.label}>
                <Link className="list-row more__row" to={item.to}>
                  <span className="list-row__icon">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <span className="list-row__main">
                    <span className="list-row__title">{item.label}</span>
                    <span className="list-row__sub">{item.description}</span>
                  </span>
                  <Icon name="chevronRight" size={16} className="muted" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
