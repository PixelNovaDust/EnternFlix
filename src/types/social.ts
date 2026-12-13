
export interface SocialPlatform {
  id: string;
  slug: string;
  name: string;
  baseUrl: string;
  logo: string | null;
  svg: string | null;
}

export interface SocialAccount {

  platformId?: string;
  platformSlug: string;
  username: string;
  verified?: boolean;
  available?: boolean;
}
