export interface CompanyPublishedJob {
  id: string;
  title: string;
  employmentType: string;
  workplaceType: string;
  location: string | null;
  minSalary: number | null;
  maxSalary: number | null;
  currency: string;
}