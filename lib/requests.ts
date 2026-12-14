import { normalizePhone } from "./clinics";
import { getSupabase } from "./supabase";

export type UserRole = "owner" | "admin";
export type Species = "cat" | "dog" | "other";
export type RequestStatus = "pending" | "confirmed" | "declined";

export type UserProfile = {
  id: string;
  role: UserRole;
  clinic_id: number | null;
};

export type SessionInfo = {
  userId: string;
  email: string;
  profile: UserProfile;
};

export type DbClinic = {
  id: number;
  name: string;
};

export type UrgentRequest = {
  id: string;
  owner_id: string;
  clinic_id: number;
  pet_name: string;
  species: Species;
  phone: string;
  symptoms: string;
  urgency: "urgent";
  status: RequestStatus;
  created_at: string;
  updated_at: string;
};

export type RequestFormInput = {
  clinic_id: number;
  pet_name: string;
  species: Species;
  phone: string;
  symptoms: string;
};

export type ValidationErrors = Partial<Record<"clinic_id" | "pet_name" | "species" | "phone" | "symptoms", string>>;

export const speciesLabels: Record<Species, string> = {
  cat: "кошка",
  dog: "собака",
  other: "другой питомец",
};

export const statusLabels: Record<RequestStatus, string> = {
  pending: "ждём ответ клиники",
  confirmed: "клиника ждёт вас",
  declined: "клиника не сможет принять",
};

export function validateRequestInput(input: RequestFormInput): {
  errors: ValidationErrors;
  normalizedPhone: string | null;
} {
  const errors: ValidationErrors = {};
  const petName = input.pet_name.trim();
  if (!petName) {
    errors.pet_name = "укажите кличку питомца";
  } else if (petName.length > 40) {
    errors.pet_name = "кличка не должна быть длиннее 40 символов";
  }

  if (!["cat", "dog", "other"].includes(input.species)) {
    errors.species = "выберите вид питомца";
  }

  const normalizedPhone = normalizePhone(input.phone);
  if (!normalizedPhone) {
    errors.phone = "введите номер в формате +7 900 000 00 00";
  }

  if (input.symptoms.length > 500) {
    errors.symptoms = "описание не должно быть длиннее 500 символов";
  }

  if (!Number.isInteger(input.clinic_id) || input.clinic_id < 1) {
    errors.clinic_id = "выберите клинику из списка";
  }

  return { errors, normalizedPhone };
}

export function translateDbError(
  error: { code?: string; message?: string; status?: number } | null | undefined
): string {
  if (!error) return "произошла неизвестная ошибка. попробуйте снова.";
  const code = error.code || "";
  const msg = (error.message || "").toLowerCase();

  if (code === "23505" || msg.includes("one_pending_per_clinic") || msg.includes("duplicate key")) {
    return "у вас уже есть активный запрос в эту клинику. дождитесь ответа или отмените текущий запрос в разделе «записи».";
  }
  if (code === "23514" || msg.includes("check constraint")) {
    return "сервер отклонил данные. проверьте кличку (до 40 символов), телефон (+7 и 10 цифр) и описание (до 500 символов).";
  }
  if (code === "42501" || msg.includes("permission denied") || msg.includes("row-level security") || msg.includes("invalid clinic action") || msg.includes("invalid owner action")) {
    return "недостаточно прав для этого действия. проверьте, под какой ролью вы вошли, или обновите страницу.";
  }
  if (code === "23503" || msg.includes("foreign key")) {
    return "выбранная клиника или профиль не найдены. обновите страницу и попробуйте снова.";
  }
  if (msg.includes("invalid login credentials")) {
    return "неверная почта или пароль. проверьте данные и попробуйте снова.";
  }
  if (msg.includes("email not confirmed")) {
    return "почта ещё не подтверждена. проверьте письмо или используйте учебный аккаунт.";
  }
  if (msg.includes("user already registered")) {
    return "аккаунт с такой почтой уже существует. переключитесь на вход.";
  }
  if (msg.includes("password should be at least")) {
    return "пароль должен быть не короче 6 символов.";
  }
  if (msg.includes("failed to fetch") || msg.includes("network") || msg.includes("load failed")) {
    return "нет связи с сервером. проверьте подключение к интернету и попробуйте снова.";
  }
  return "не удалось выполнить запрос. попробуйте снова через несколько секунд.";
}

export async function loadSessionInfo(): Promise<{
  session: SessionInfo | null;
  error: string | null;
  configured: boolean;
}> {
  const supabase = getSupabase();
  if (!supabase) {
    return { session: null, error: null, configured: false };
  }
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    if (userError.message.toLowerCase().includes("auth session missing")) {
      return { session: null, error: null, configured: true };
    }
    return { session: null, error: translateDbError(userError), configured: true };
  }
  if (!userData.user) {
    return { session: null, error: null, configured: true };
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, clinic_id")
    .eq("id", userData.user.id)
    .single();
  if (profileError || !profile) {
    return {
      session: null,
      error: translateDbError(profileError),
      configured: true,
    };
  }
  return {
    session: {
      userId: userData.user.id,
      email: userData.user.email || "",
      profile: profile as UserProfile,
    },
    error: null,
    configured: true,
  };
}

export async function fetchDbClinics(): Promise<{ data: DbClinic[]; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { data: [], error: null };
  const { data, error } = await supabase
    .from("clinics")
    .select("id, name")
    .order("id", { ascending: true });
  if (error) return { data: [], error: translateDbError(error) };
  return { data: (data || []) as DbClinic[], error: null };
}

export async function fetchUrgentRequests(): Promise<{ data: UrgentRequest[]; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { data: [], error: null };
  const { data, error } = await supabase
    .from("urgent_requests")
    .select("id, owner_id, clinic_id, pet_name, species, phone, symptoms, urgency, status, created_at, updated_at")
    .order("created_at", { ascending: false });
  if (error) return { data: [], error: translateDbError(error) };
  return { data: (data || []) as UrgentRequest[], error: null };
}

export async function createUrgentRequest(input: {
  clinic_id: number;
  pet_name: string;
  species: Species;
  phone: string;
  symptoms: string;
}): Promise<{ data: UrgentRequest | null; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) {
    return { data: null, error: "база данных не подключена в этом окружении." };
  }
  const { data, error } = await supabase
    .from("urgent_requests")
    .insert({
      clinic_id: input.clinic_id,
      pet_name: input.pet_name.trim(),
      species: input.species,
      phone: input.phone,
      symptoms: input.symptoms.trim(),
    })
    .select("id, owner_id, clinic_id, pet_name, species, phone, symptoms, urgency, status, created_at, updated_at")
    .single();
  if (error) return { data: null, error: translateDbError(error) };
  return { data: data as UrgentRequest, error: null };
}

export async function updateUrgentRequestByOwner(
  id: string,
  input: { pet_name: string; species: Species; phone: string; symptoms: string }
): Promise<{ data: UrgentRequest | null; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { data: null, error: "база данных не подключена." };
  const { data, error } = await supabase
    .from("urgent_requests")
    .update({
      pet_name: input.pet_name.trim(),
      species: input.species,
      phone: input.phone,
      symptoms: input.symptoms.trim(),
    })
    .eq("id", id)
    .select("id, owner_id, clinic_id, pet_name, species, phone, symptoms, urgency, status, created_at, updated_at")
    .single();
  if (error) return { data: null, error: translateDbError(error) };
  return { data: data as UrgentRequest, error: null };
}

export async function deleteUrgentRequest(id: string): Promise<{ error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { error: "база данных не подключена." };
  const { error } = await supabase.from("urgent_requests").delete().eq("id", id);
  if (error) return { error: translateDbError(error) };
  return { error: null };
}

export async function answerUrgentRequestByClinic(
  id: string,
  status: "confirmed" | "declined"
): Promise<{ data: UrgentRequest | null; error: string | null }> {
  const supabase = getSupabase();
  if (!supabase) return { data: null, error: "база данных не подключена." };
  const { data, error } = await supabase
    .from("urgent_requests")
    .update({ status })
    .eq("id", id)
    .select("id, owner_id, clinic_id, pet_name, species, phone, symptoms, urgency, status, created_at, updated_at")
    .single();
  if (error) return { data: null, error: translateDbError(error) };
  return { data: data as UrgentRequest, error: null };
}

export function formatRequestTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
