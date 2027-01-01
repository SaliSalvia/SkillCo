// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface DeleteMyAccountOutput {
  deleted: true | "__unknown__";
}
/** Deletes the signed-in person's account and, with it, their profile. */
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteMyAccountOutput);
}

export interface GetMyProfileOutput {
  email: string | null;
  profile: {
    displayName: string;
    city: string;
    phone: string | null;
    interests: string[];
    xp: {
      [k: string]: number | undefined;
    };
  } | null;
}
/** The signed-in person's own profile, or null before they have filled one in. */
export function getMyProfile(): Promise<GetMyProfileOutput> {
  return api.get<GetMyProfileOutput>(`/api/public/profile`);
}

export interface SaveMyProfileInput {
  displayName: string;
  city: string;
  phone: string | null;
  /**
   * @maxItems 50
   */
  interests: string[];
  xp: {
    [k: string]: number | undefined;
  };
}
export interface SaveMyProfileOutput {
  displayName: string;
  city: string;
  phone: string | null;
  interests: string[];
  xp: {
    [k: string]: number | undefined;
  };
}
/** Creates or replaces the signed-in person's own profile. */
export function saveMyProfile(input: SaveMyProfileInput): Promise<SaveMyProfileOutput> {
  return api.put<SaveMyProfileOutput>(`/api/public/profile`, input);
}
