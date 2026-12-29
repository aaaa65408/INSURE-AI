import { DisplayNameForm } from '@features/settings/presentation/DisplayNameForm';
import { DataSourceSection } from '@features/settings/presentation/DataSourceSection';
import { FONT_LABEL, THEME_LABEL, usePreferences, type FontScale, type ThemeMode } from '@shared/theme/preferences';
import { Notice } from '@shared/ui/Content';
import { Tabs } from '@shared/ui/Tabs';
import '@features/settings/presentation/settings.css';

const THEMES = (Object.keys(THEME_LABEL) as ThemeMode[]).map((id) => ({ id, label: THEME_LABEL[id] }));
const FONTS = (Object.keys(FONT_LABEL) as FontScale[]).map((id) => ({ id, label: FONT_LABEL[id] }));

const DISCLAIMERS = [
  'AI 分析與回答僅供業務員參考，不是保險公司的正式核保或理賠決定。',
  '疾病或手術代碼不等於診斷，也不代表符合保障。',
  '條款以保險公司正式保單條款、批註及個別契約為準；引用時請核對頁碼來源。',
  '商品比較只呈現條款依據上的異同，不對商品排名，也不提供未經核實的保費。',
];

/** 個人設定: name, appearance, font size, disclaimer and data sources. No account in phase 1. */
export function SettingsPage() {
  const preferences = usePreferences();

  return (
    <div className="page settings">
      <section className="card stack stack--sm" aria-label="使用者">
        <h2 className="card__title">使用者</h2>
        <Notice tone="info">第一階段不需要登入，也沒有帳號。名稱與設定只儲存在這台裝置，不會上傳或同步。</Notice>
        <DisplayNameForm />
      </section>

      <section className="card stack stack--sm" aria-label="外觀">
        <h2 className="card__title">外觀</h2>
        <div className="stack stack--sm">
          <p className="field__label" id="theme-label">
            主題（目前：{preferences.resolvedTheme === 'dark' ? '深色' : '淺色'}）
          </p>
          <Tabs label="主題" items={THEMES} value={preferences.themeMode} onChange={preferences.setThemeMode} />
        </div>
        <div className="stack stack--sm">
          <p className="field__label">字體大小</p>
          <Tabs label="字體大小" items={FONTS} value={preferences.fontScale} onChange={preferences.setFontScale} />
          <p className="settings__sample">範例文字：本契約生效日起三十日為等待期間。</p>
        </div>
      </section>

      <section className="card stack stack--sm" aria-label="免責聲明與資料來源">
        <h2 className="card__title">免責聲明</h2>
        <ul className="bullets">
          {DISCLAIMERS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <DataSourceSection />
    </div>
  );
}
