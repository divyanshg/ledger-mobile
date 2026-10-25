import { format } from 'date-fns';
import { Link } from 'expo-router';
import { Phone, Plus, Trash2, Users } from 'lucide-react-native';
import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import { toast } from 'sonner-native';

import { type StaffMember, useDeleteStaff, useGetStaff } from '@/api/staff';
import { BaseView, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import ScreenHeader from '@/components/ui/screen-header';

const MAX_STAFF = 5;

function StaffCard({
  staff,
  onRemove,
  isRemoving,
}: {
  staff: StaffMember;
  onRemove: () => void;
  isRemoving: boolean;
}) {
  const fullName =
    `${staff.firstName} ${staff.middleName || ''} ${staff.lastName || ''}`.trim();

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">
            {fullName}
          </Text>
          {staff.phoneNumber ? (
            <View className="mt-1 flex-row items-center gap-1">
              <Phone size={14} color="#6B7280" />
              <Text className="text-sm text-gray-500">{staff.phoneNumber}</Text>
            </View>
          ) : null}
          <Text className="mt-1 text-xs text-gray-400">
            Added {format(new Date(staff.staffLinkCreatedAt), 'MMM dd, yyyy')}
          </Text>
        </View>
        <Pressable
          onPress={onRemove}
          disabled={isRemoving}
          hitSlop={8}
          className="items-center justify-center rounded-lg border border-red-200 bg-red-50 p-2 active:bg-red-100"
        >
          <Trash2 size={18} color="#EF4444" />
        </Pressable>
      </View>
    </View>
  );
}

function EmptyState() {
  return (
    <View className="flex-1 items-center justify-center px-8">
      <View className="mb-4 items-center justify-center rounded-full bg-gray-100 p-4">
        <Users size={40} color="#9CA3AF" />
      </View>
      <Text className="mb-2 text-lg font-semibold text-gray-900">
        No Staff Members
      </Text>
      <Text className="text-center text-sm text-gray-500">
        Add staff members to give them read-only access to your accounts,
        ledgers, and committees.
      </Text>
    </View>
  );
}

function confirmRemoveStaff(
  staff: StaffMember,
  deleteStaff: (args: { staffLinkId: string }) => Promise<unknown>
) {
  const fullName = `${staff.firstName} ${staff.lastName || ''}`.trim();
  Alert.alert(
    'Remove Staff Member',
    `Are you sure you want to remove ${fullName}? They will no longer be able to view your accounts.`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteStaff({ staffLinkId: staff.id });
            toast.success(`${fullName} removed`);
          } catch {
            toast.error('Failed to remove staff member');
          }
        },
      },
    ]
  );
}

function AddStaffButton({ canAddMore }: { canAddMore: boolean }) {
  return (
    <View className="px-4 pb-8">
      <Link href="/manage-staff/add-staff" asChild>
        <Pressable
          disabled={!canAddMore}
          className={`flex-row items-center justify-center gap-2 rounded-xl p-4 ${canAddMore ? 'bg-brand-blue active:bg-brand-blue/90' : 'bg-gray-300'}`}
        >
          <Plus size={20} color="white" />
          <Text className="text-base font-semibold text-white">
            {canAddMore ? 'Add Staff Member' : 'Staff Limit Reached (5/5)'}
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

export default function ManageStaffScreen() {
  const { data, isLoading } = useGetStaff();
  const { mutateAsync: deleteStaff, isPending: isDeleting } = useDeleteStaff();
  const staffList = data?.data ?? [];
  const canAddMore = staffList.length < MAX_STAFF;

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Manage Staff" />
        <LoadingState message="Loading staff..." />
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Manage Staff">
        <Text className="text-sm text-gray-500">
          {staffList.length}/{MAX_STAFF}
        </Text>
      </ScreenHeader>

      {staffList.length === 0 ? (
        <EmptyState />
      ) : (
        <View className="flex-1 px-4 pt-4">
          {staffList.map((staff) => (
            <StaffCard
              key={staff.id}
              staff={staff}
              onRemove={() => confirmRemoveStaff(staff, deleteStaff)}
              isRemoving={isDeleting}
            />
          ))}
        </View>
      )}

      <AddStaffButton canAddMore={canAddMore} />
    </BaseView>
  );
}
