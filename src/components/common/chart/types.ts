export interface ChartSeries {
  name: string;
  data: (number | null)[];
  colorRole?: string;
  pointColorRoles?: readonly string[];
  dashed?: boolean;
  lighten?: boolean;
}
