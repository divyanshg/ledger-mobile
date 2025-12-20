import { skipToken } from '@tanstack/react-query';
import React from 'react';

import { useGetForAdmin } from '@/api/products/use-get-for-admin';
import ProductsTable from '@/components/products-table';

export default function AccProductTable({ accountId }: { accountId: string }) {
  const { data, isLoading, isRefetching, refetch } = useGetForAdmin({
    variables: accountId
      ? {
          accountId,
        }
      : skipToken,
  });

  if (isLoading) return null;

  return (
    <ProductsTable
      products={data as any}
      refetch={refetch}
      isRefetching={isRefetching}
    />
  );
}
