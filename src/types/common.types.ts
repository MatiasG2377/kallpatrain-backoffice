export interface IValidationErrorItem {
  loc?: Array<string | number>;
  msg?: string;
  type?: string;
}

export interface IApiErrorBody {
  detail?: string | IValidationErrorItem[];
}
