import type { ActionDefinition } from './types';

export const ACTION_CATALOG: ReadonlyArray<ActionDefinition> = [
  {
    actionId: 'apply-leave',
    label: 'Apply Leave',
    description: 'Open the apply leave form',
    keywords: ['apply leave', 'request leave', 'take leave', 'leave request', 'apply for leave'],
  },
  {
    actionId: 'comp-off',
    label: 'Apply Comp Off',
    description: 'Open the compensatory off request form',
    keywords: ['comp off', 'comp-off', 'compensatory off', 'apply comp off', 'apply comp-off'],
  },
  {
    actionId: 'regularize',
    label: 'Regularize Attendance',
    description: 'Open the attendance regularisation form',
    keywords: ['regularize', 'regularise', 'regularisation', 'regularization', 'attendance correction', 'fix attendance'],
  },
  {
    actionId: 'see-more',
    label: 'See More',
    description: 'Open additional quick actions and items',
    keywords: ['see more', 'more options', 'quick items', 'more actions'],
  },
];
