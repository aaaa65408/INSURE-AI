import { useState } from 'react';
import { loadDataStatus, refreshDataStatus, type DataStatus } from '@features/settings/data/dataStatus';
import { errorMessage } from '@shared/errors/errorMessage';
import { useAsync } from '@shared/hooks/useAsync';
import { Button } from '@shared/ui/Button';
import { Notice } from '@shared/ui/Content';
import { DefList } from '@shared/ui/Pieces';
import { AsyncView } from '@shared/ui/States';
import { useToast } from '@shared/ui/Toast';
import { formatDate } from '@shared/utils/format';

const ORIGIN: Record<DataStatus['origin'], string> = {
  remote: '剛從 GitHub 公開資料更新',
  cache: '這台裝置上的快取',
  bundled: 'App 內建的資料（尚未連上 GitHub 或 GitHub 上沒有更新的版本）',
};

const SAMPLE = 'AI 問答、全域搜尋、條款內容、歷史版本、醫療知識、理賠分析、商品比較、法規、文件與 OCR、收藏與通知';

/** 資料來源說明: where the public data came from, how fresh it is, and what is still sample content. */
export function DataSourceSection() {
  const request = useAsync((signal) => loadDataStatus(signal), []);
  const [refreshed, setRefreshed] = useState<DataStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const refresh = async () => {
    setBusy(true);
    try {
      const next = await refreshDataStatus();
      setRefreshed(next);
      toast(next.origin === 'remote' ? '已是 GitHub 上的最新公開資料' : '目前無法從 GitHub 更新，沿用現有資料');
    } catch (cause) {
      toast(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card stack stack--sm" aria-label="資料來源說明">
      <h2 className="card__title">資料來源說明</h2>
      <AsyncView state={request.state} onRetry={request.reload} loadingRows={2} loadingLabel="正在讀取公開資料狀態…">
        {(loaded) => {
          const status = refreshed ?? loaded;
          return (
            <>
              <DefList
                items={[
                  { term: '公開資料', value: ORIGIN[status.origin] },
                  { term: '資料版本', value: formatDate(status.dataVersion.slice(0, 10)) },
                  { term: '上次檢查 GitHub', value: status.checkedAt ? new Date(status.checkedAt).toLocaleString('zh-TW') : '尚未成功連線', gap: !status.checkedAt },
                  { term: '官方來源公司', value: `${status.officialCompanies} 家（政府開放資料）` },
                  { term: '官方來源商品', value: status.officialProducts ? `${status.officialProducts} 項` : '尚未收錄', gap: !status.officialProducts },
                  { term: '示範商品', value: `${status.sampleProducts} 項（虛構）` },
                ]}
              />
              <Button variant="secondary" size="sm" disabled={busy} onClick={refresh}>
                {busy ? '檢查中…' : '立即檢查更新'}
              </Button>
            </>
          );
        }}
      </AsyncView>
      <DefList items={[{ term: '示範資料', value: SAMPLE }]} />
      <Notice tone="warn">
        保險公司名單來自官方開放資料；商品、條款與其他功能目前仍是示範內容，公司與商品名稱為虛構。這個版本不需要登入，也不會上傳任何資料。
      </Notice>
    </section>
  );
}
