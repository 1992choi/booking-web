import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BackButton from '@/components/ui/BackButton';
import { getMerchantOnServer } from '@/lib/api/server';
import { merchantTypeBadgeVariants, MERCHANT_TYPE_LABELS } from '@/lib/constants/merchant';
import type { MerchantDetail } from '@/lib/types/merchant';
import { ResourceSection } from './_components/ResourceSection';
import { ReviewSection } from './_components/ReviewSection';

interface PageProps {
  params: Promise<{ id: string }>;
}

/** `/owners/abc` 같은 경로로 백엔드에 NaN을 보내지 않도록 걸러낸다. */
async function loadMerchant(params: PageProps['params']): Promise<MerchantDetail> {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const merchant = await getMerchantOnServer(Number(id));
  if (!merchant) notFound();

  return merchant;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const merchant = await loadMerchant(params);
  const description = `${MERCHANT_TYPE_LABELS[merchant.type]} · 예약 가능 항목 ${merchant.resources.length}개. Bookit에서 ${merchant.name} 예약하기.`;
  const path = `/owners/${merchant.id}`;

  return {
    title: merchant.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${merchant.name} | Bookit`,
      description,
      url: path,
      type: 'website',
    },
  };
}

export default async function MerchantPublicDetailPage({ params }: PageProps) {
  const merchant = await loadMerchant(params);

  return (
    <>
      <Header />

      <main className="max-w-(--breakpoint-sm) mx-auto px-4 py-6">
        <BackButton label="목록으로" />

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">{merchant.name}</h1>
            <span className={merchantTypeBadgeVariants({ type: merchant.type })}>
              {MERCHANT_TYPE_LABELS[merchant.type]}
            </span>
          </div>
          <p className="text-sm text-gray-400">
            {merchant.resources.length}개의 예약 가능 항목
          </p>
        </div>

        <div className="border-t border-gray-100 mb-6" />

        <ResourceSection resources={merchant.resources} />

        <div className="border-t border-gray-100 my-6" />

        <ReviewSection merchantId={merchant.id} />
      </main>
    </>
  );
}
