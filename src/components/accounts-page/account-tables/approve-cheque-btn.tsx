import { Check } from 'lucide-react-native';
import React from 'react';
import { toast } from 'sonner-native';

import { useApproveCheque } from '@/api/ledger/use-approve-pending-cheque';
import { Text } from '@/components/ui';
import { Button } from '@/components/ui/button';

type ApproveChequeBtnProps = {
  txnId: string;
  accountId: string;
};

const ApproveChequeBtn: React.FC<ApproveChequeBtnProps> = ({
  txnId,
  accountId,
}) => {
  const approveMutation = useApproveCheque();

  const handleClick = async () => {
    try {
      toast.promise(approveMutation.mutateAsync({ txnId, accountId }), {
        loading: 'Approving cheque...',
        success: (_) => 'Cheque approved',
        error: (err: any) =>
          err.response.data.message ?? 'Failed to approve cheque',
      });
    } catch (error) {
      console.error('Approval failed', error);
    }
  };

  return (
    <Button
      onPress={handleClick}
      disabled={approveMutation.isPending}
      className="h-14 bg-white"
    >
      <Text className="pt-2 font-semibold text-white">
        {approveMutation.isPending ? 'Approving...' : <Check color={'#000'} />}
      </Text>
    </Button>
  );
};

export default ApproveChequeBtn;
