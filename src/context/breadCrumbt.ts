// @/context/breadcrumbContext.ts
import { createContext } from 'react';
import { BreadcrumbContextType } from '@/context/types';

export const BreadcrumbContext = createContext<BreadcrumbContextType | undefined>(undefined);