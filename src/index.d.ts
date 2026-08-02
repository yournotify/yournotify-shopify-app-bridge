export type Payload=Record<string,unknown>;
export function buildEmbedRedirect(options:{shop:string;host:string;path?:string}):string;
export interface YournotifyShopifyClient{identify(externalIdOrData:string|Payload,traits?:Payload):Promise<any>;track(eventOrData:string|Payload,properties?:Payload,options?:Payload):Promise<any>;trackBatch(events:Payload[],options?:Payload):Promise<any>;alias(data:Payload):Promise<any>;syncCustomer(customer:Payload,listId?:number):Promise<any>;trackCustomerCreated(customer:Payload):Promise<any>;trackOrderCompleted(order:Payload):Promise<any>;sendReward(data?:Payload):Promise<any>}
export function createYournotifySyncClient(options:{apiKey:string;apiUrl?:string;timeout?:number;maxRetries?:number}):YournotifyShopifyClient;
