export interface Counter {
  id: {
    id: string;
  };
  owner: string;
  count: string;
}

export interface CounterObject {
  objectId: string;
  version: string;
  digest: string;
  content?: {
    dataType: string;
    type: string;
    hasPublicTransfer: boolean;
    fields: Counter;
  };
}
