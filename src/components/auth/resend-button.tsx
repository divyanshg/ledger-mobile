import { Button } from '@/components/ui';

interface ResendButtonProps {
  canResend: boolean;
  isLoading: boolean;
  timerText: string;
  onResend: () => void;
}

export default function ResendButton({
  canResend,
  isLoading,
  timerText,
  onResend,
}: ResendButtonProps) {
  const handleResend = () => {
    if (canResend) {
      console.log('Resending OTP...');
      onResend();
      // Add your resend OTP logic here
    }
  };

  return (
    <Button
      label={canResend ? 'Resend' : `Resend(${timerText})`}
      variant="ghost"
      className="w-auto justify-start bg-transparent px-0 text-start text-brand-primary"
      textClassName="text-start font-semibold"
      onPress={handleResend}
      disabled={!canResend || isLoading}
      testID="resend-otp-button"
    />
  );
}
