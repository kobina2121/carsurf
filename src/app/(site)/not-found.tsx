import { ErrorView } from "@/components/errors/error-view";
import { ButtonLink } from "@/components/ui/button";

/** notFound() inside the site (e.g. a removed car or company): keeps header and tab bar. */
export default function SiteNotFound() {
  return (
    <ErrorView
      code="404"
      title="We couldn't find that"
      actions={
        <>
          <ButtonLink href="/cars">Browse cars</ButtonLink>
          <ButtonLink href="/companies" variant="outline">
            Rental companies
          </ButtonLink>
        </>
      }
    >
      It may have been removed, or the link is wrong. Bookings you made are still in My bookings.
    </ErrorView>
  );
}
