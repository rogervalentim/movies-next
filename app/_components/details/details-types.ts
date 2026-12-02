import type { MediaType, TmdbListItem } from "../home/media-adapter";

/**
 * Formatos crus das respostas de detalhe do TMDB usadas em /movie, /serie e /person.
 * Estendem as tipagens de `app/types` com os campos que o novo layout exibe,
 * todos opcionais ou anuláveis, porque o TMDB omite muita coisa em títulos pouco catalogados.
 */

export interface TmdbNamed {
  id?: number;
  name: string;
}

export interface TmdbCompany extends TmdbNamed {
  logo_path?: string | null;
}

export interface TmdbLanguage {
  iso_639_1?: string;
  name: string;
  english_name?: string;
}

interface TmdbMediaDetailsBase {
  id: number;
  overview?: string | null;
  tagline?: string | null;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  status?: string | null;
  original_language?: string | null;
  genres?: TmdbNamed[];
  production_companies?: TmdbCompany[];
  production_countries?: TmdbNamed[];
  spoken_languages?: TmdbLanguage[];
  homepage?: string | null;
}

export interface TmdbMovieDetails extends TmdbMediaDetailsBase {
  title: string;
  original_title?: string;
  release_date?: string;
  runtime?: number | null;
  budget?: number;
  revenue?: number;
  imdb_id?: string | null;
  belongs_to_collection?: {
    id: number;
    name: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
  } | null;
}

export interface TmdbSeason {
  id: number;
  name: string;
  overview?: string;
  air_date?: string | null;
  episode_count?: number;
  poster_path?: string | null;
  season_number: number;
  vote_average?: number;
}

export interface TmdbSerieDetails extends TmdbMediaDetailsBase {
  name: string;
  original_name?: string;
  first_air_date?: string;
  last_air_date?: string | null;
  number_of_seasons?: number;
  number_of_episodes?: number;
  episode_run_time?: number[];
  in_production?: boolean;
  type?: string | null;
  networks?: TmdbCompany[];
  created_by?: TmdbNamed[];
  seasons?: TmdbSeason[];
}

export type TmdbMediaDetails = TmdbMovieDetails | TmdbSerieDetails;

export interface TmdbCastMember {
  id: number;
  name: string;
  character?: string | null;
  profile_path?: string | null;
  order?: number;
}

export interface TmdbCreditsResponse {
  cast?: TmdbCastMember[];
}

export interface TmdbPersonDetails {
  id: number;
  name: string;
  profile_path?: string | null;
  biography?: string | null;
  birthday?: string | null;
  deathday?: string | null;
  place_of_birth?: string | null;
  known_for_department?: string | null;
  /** 0 não informado, 1 feminino, 2 masculino, 3 não binário. */
  gender?: number;
  also_known_as?: string[];
}

export interface TmdbPersonCredit extends TmdbListItem {
  media_type: MediaType | string;
  character?: string | null;
  job?: string | null;
  popularity?: number;
  vote_count?: number;
  episode_count?: number;
}

export interface TmdbCombinedCredits {
  cast?: TmdbPersonCredit[];
  crew?: TmdbPersonCredit[];
}

export function isMovieDetails(details: TmdbMediaDetails): details is TmdbMovieDetails {
  return "title" in details;
}
