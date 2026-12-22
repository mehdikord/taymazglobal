import type { TourStep } from "../engine";
import { accountTour } from "./account";
import { adminNewTour, adminsTour } from "./admins";
import { categoriesTour, categoryNewTour } from "./categories";
import { countriesTour, countryNewTour } from "./countries";
import { dashboardTour } from "./dashboard";
import { leadsTour } from "./leads";
import { mediaTour } from "./media";
import { officeNewTour, officesTour } from "./offices";
import { ordersTour } from "./orders";
import { portfolioNewTour, portfolioTour } from "./portfolio";
import { productNewTour, productsTour } from "./products";
import { servicesTour, serviceNewTour } from "./services";
import { settingsTour } from "./settings";
import { tagNewTour, tagsTour } from "./tags";
import { teamNewTour, teamTour } from "./team";

export const TOURS = {
  dashboard: dashboardTour,
  products: productsTour,
  "products-new": productNewTour,
  services: servicesTour,
  "services-new": serviceNewTour,
  categories: categoriesTour,
  "categories-new": categoryNewTour,
  portfolio: portfolioTour,
  "portfolio-new": portfolioNewTour,
  team: teamTour,
  "team-new": teamNewTour,
  offices: officesTour,
  "offices-new": officeNewTour,
  countries: countriesTour,
  "countries-new": countryNewTour,
  tags: tagsTour,
  "tags-new": tagNewTour,
  admins: adminsTour,
  "admins-new": adminNewTour,
  media: mediaTour,
  leads: leadsTour,
  orders: ordersTour,
  settings: settingsTour,
  account: accountTour,
} satisfies Record<string, TourStep[]>;

export type TourKey = keyof typeof TOURS;
