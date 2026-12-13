import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../lib/query-keys.js';
import { commerceService } from '../services/commerce.service.js';

export function useValidatePromoMutation(options = {}) {
  return useMutation({
    mutationFn: (code) => commerceService.validatePromo(code),
    ...options,
  });
}

export function useCheckoutMutation(options = {}) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => commerceService.createCheckout(payload),
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.me() });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard.santri() });
      qc.invalidateQueries({ queryKey: queryKeys.catalog.all });
      qc.invalidateQueries({ queryKey: queryKeys.admin.all });
      options.onSuccess?.(...args);
    },
    ...options,
  });
}
