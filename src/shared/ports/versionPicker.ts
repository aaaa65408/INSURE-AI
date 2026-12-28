import { createContext, useContext, type ComponentType } from 'react';

export type DateBasis = 'contract_start' | 'event';

export const DATE_BASIS_LABEL: Record<DateBasis, string> = {
  contract_start: '契約起始日',
  event: '事故日期',
};

export interface PickedVersion {
  readonly productId: string;
  readonly productName: string;
  readonly companyName: string;
  readonly versionId: string;
  readonly versionLabel: string;
  readonly dateBasis: DateBasis;
  readonly date: string;
}

export interface VersionPickerProps {
  picked: PickedVersion | null;
  initialProductId?: string;
  onPicked(version: PickedVersion | null): void;
}

/** Slot filled at bootstrap so any feature can embed "find the applicable version by date". */
export const VersionPickerContext = createContext<ComponentType<VersionPickerProps> | null>(null);

export const useVersionPicker = () => useContext(VersionPickerContext);
