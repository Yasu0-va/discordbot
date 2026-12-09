import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BotIdentity, DEFAULT_BOT_IDENTITY } from './data/botData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CommandSimulator } from './components/CommandSimulator';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { CommunitiesProof } from './components/CommunitiesProof';
import { PricingAndFaq } from './components/PricingAndFaq';
import { InviteModal } from './components/InviteModal';
import { CustomizeBotModal } from './components/CustomizeBotModal';
import { CheckoutModal, CheckoutPlan } from './components/CheckoutModal';
import { Footer } from './components/Footer';

export default function App() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<CheckoutPlan>('annual');
  const [selectedTier, setSelectedTier] = useState<'core' | 'studio'>('core');

  const [botIdentity, setBotIdentity] = useState<BotIdentity>(DEFAULT_BOT_IDENTITY);

  useEffect(() => {
    document.title = `${botIdentity.name} — Discord Bot`;
  }, [botIdentity]);

  const handleOpenInvite = (tier: 'core' | 'studio' = 'core') => {
    setSelectedTier(tier);
    setInviteOpen(true);
  };

  const handleOpenCheckout = (plan: CheckoutPlan) => {
    setInviteOpen(false);
    setCheckoutPlan(plan);
    setCheckoutOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-[#F5F5F5]">
        <Navbar botName={botIdentity.name} onOpenInvite={() => handleOpenInvite('core')} />

        <main>
          <Hero
            botIdentity={botIdentity}
            onOpenInvite={() => handleOpenInvite('core')}
            onOpenCustomize={() => setCustomizeOpen(true)}
          />
          <CommandSimulator botName={botIdentity.name} />
          <CapabilitiesBento />
          <CommunitiesProof botName={botIdentity.name} />
          <PricingAndFaq
            onSelectTier={(tier) => handleOpenInvite(tier)}
            onCheckout={handleOpenCheckout}
          />
        </main>

        <Footer
          botIdentity={botIdentity}
          onOpenCustomize={() => setCustomizeOpen(true)}
        />

        <InviteModal
          isOpen={inviteOpen}
          initialTier={selectedTier}
          botIdentity={botIdentity}
          onClose={() => setInviteOpen(false)}
          onCheckout={handleOpenCheckout}
        />

        <CheckoutModal
          isOpen={checkoutOpen}
          initialPlan={checkoutPlan}
          botName={botIdentity.name}
          supportInvite={botIdentity.supportInvite}
          onClose={() => setCheckoutOpen(false)}
        />

        <CustomizeBotModal
          isOpen={customizeOpen}
          botIdentity={botIdentity}
          onSave={setBotIdentity}
          onClose={() => setCustomizeOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
