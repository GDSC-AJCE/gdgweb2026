import type { Metadata } from "next";
import PageVisibilityGuard from "@/components/PageVisibilityGuard";
import VisibleSection from "@/components/site/VisibleSection";
import SiteSection from "@/components/site/SiteSection";
import PageHero from "@/components/site/PageHero";
import { Button } from "@/components/ui/Button";
import ContactMessage from "@/components/contact/ContactMessage";
import ContactChannels from "@/components/contact/ContactChannels";
import ContactOrganizers from "@/components/contact/ContactOrganizers";
import ContactExtras from "@/components/contact/ContactExtras";
import { CHAPTER_EMAIL } from "@/components/contact/contactContent";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with GDG on Campus AJCE for speaker opportunities, workshop partnerships, sponsorships, hackathons or general questions.",
};

export default function ContactPage() {
  return (
    <PageVisibilityGuard pageId="contact">
      <div className="bg-white">
        <VisibleSection page="contact" id="header">
          <PageHero
            kicker="Contact"
            title="Say hello."
            tone="red"
            description="Speaker opportunities, workshop partnerships, hackathons or community tracks: reach the GDG AJCE organising team here."
          >
            <Button asChild variant="blue" size="square">
              <a href="#message">Send a message</a>
            </Button>
            <Button asChild variant="frame" size="square" className="bg-white">
              <a href={`mailto:${CHAPTER_EMAIL}`}>{CHAPTER_EMAIL}</a>
            </Button>
          </PageHero>
        </VisibleSection>

        <VisibleSection page="contact" id="infoColumn">
          <ContactChannels />
          <ContactOrganizers />
        </VisibleSection>

        <VisibleSection page="contact" id="contactForm">
          <SiteSection id="message">
            <ContactMessage />
          </SiteSection>
        </VisibleSection>

        <VisibleSection page="contact" id="extras">
          <ContactExtras />
        </VisibleSection>
      </div>
    </PageVisibilityGuard>
  );
}
