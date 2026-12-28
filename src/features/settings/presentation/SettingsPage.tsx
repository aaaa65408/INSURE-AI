import { useState } from 'react';
import { DisplayNameForm } from '@features/settings/presentation/DisplayNameForm';
import { isApiConfigured } from '@shared/config/env';
import { ROLE_LABEL, useSession } from '@shared/session/session';
import { FONT_LABEL, THEME_LABEL, usePreferences, type FontScale, type ThemeMode } from '@shared/theme/preferences';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { DefList } from '@shared/ui/Pieces';
import { Tabs } from '@shared/ui/Tabs';
import { Tag } from '@shared/ui/Tag';
import '@features/settings/presentation/settings.css';

const THEMES = (Object.keys(THEME_LABEL) as ThemeMode[]).map((id) => ({ id, label: THEME_LABEL[id] }));
const FONTS = (Object.keys(FONT_LABEL) as FontScale[]).map((id) => ({ id, label: FONT_LABEL[id] }));

const DISCLAIMERS = [
  'AI 分析與回答僅供業務員參考，不是保險公司的正式核保或理賠決定。',
  '疾病或手術代碼不等於診斷，也不代表符合保障。',
  '條款以保險公司正式保單條款、批註及個別契約為準；引用時請核對頁碼來源。',
  '商品比較只呈現條款依據上的異同，不對商品排名，也不提供未經核實的保費。',
];

const LIVE = '商品目錄、登入與個人資料、文件上傳與 OCR';
const SAMPLE = 'AI 問答、全域搜尋、條款內容、歷史版本、醫療知識、理賠分析、商品比較、法規、收藏與通知';

/** 個人設定: name, appearance, font size, role, disclaimer and data sources, sign-out. */
export function SettingsPage() {
  const { user, isDemo, signOut } = useSession();
  const preferences = usePreferences();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <div className="page settings">
      <section className="card stack stack--sm" aria-label="帳號">
        <h2 className="card__title">帳號</h2>
        <DefList
          items={[
            { term: '電子郵件', value: user?.email ?? '未知', gap: !user?.email },
            {
              term: '目前角色',
              value: (
                <span className="row row--wrap">
                  {(user?.roles.length ? user.roles : (['agent'] as const)).map((role) => (
                    <Tag key={role}>{ROLE_LABEL[role]}</Tag>
                  ))}
                </span>
              ),
            },
          ]}
        />
        {isDemo && <Notice tone="info">目前使用示範帳號，名稱只會儲存在這台裝置。</Notice>}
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
        <h2 className="card__title" style={{ marginTop: 8 }}>
          資料來源說明
        </h2>
        <DefList
          items={[
            { term: isApiConfigured ? '已連接正式服務' : '可連接正式服務', value: LIVE },
            { term: '示範資料', value: SAMPLE },
          ]}
        />
        {!isApiConfigured && <Notice tone="warn">這個版本尚未設定正式服務位址，所有畫面都使用示範資料；公司與商品名稱皆為虛構。</Notice>}
      </section>

      <Button
        variant="danger"
        icon="logout"
        disabled={signingOut}
        onClick={async () => {
          setSigningOut(true);
          await signOut();
        }}
      >
        {signingOut ? '登出中…' : '登出'}
      </Button>
    </div>
  );
}
