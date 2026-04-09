import React, { useState, useRef, useCallback, useEffect } from 'react';
import type { PlaceDto, DishDto } from '../../types/tour';
import { ArrowLeftIcon, ReceiptPercentIcon } from '@heroicons/react/24/outline';
import MenuSection from './MenuSection';
import ComboSection from './ComboSection';
import VisualBillModal from './VisualBillModal';
import PlaceDetailHero from './PlaceDetailHero';
import AboutPlace from '../AboutPlace';
import AboutDish from '../AboutDish';
import {
  useCommunicationBillStore,
  selectItemCount,
} from '../../stores/useCommunicationBillStore';
import { t } from '../../utils/tourLabels';

interface PlaceDetailSheetProps {
  place: PlaceDto | null;
  isOpen: boolean;
  lang: string;
  onClose: () => void;
}

const PlaceDetailSheet: React.FC<PlaceDetailSheetProps> = ({
  place,
  isOpen,
  lang,
  onClose,
}) => {
  const [showBill, setShowBill] = useState(false);
  const [showAboutPlace, setShowAboutPlace] = useState(false);
  const [selectedDish, setSelectedDish] = useState<DishDto | null>(null);

  const billCount = useCommunicationBillStore(selectItemCount);
  const setStorePlace = useCommunicationBillStore((s) => s.setPlace);

  useEffect(() => {
    if (place) {
      setStorePlace(place.id, place.translation?.name ?? '');
    }
  }, [place, setStorePlace]);

  useEffect(() => {
    if (!isOpen) {
      setShowBill(false);
      setShowAboutPlace(false);
      setSelectedDish(null);
    }
  }, [isOpen]);

  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const y = e.currentTarget.scrollTop;
    const delta = y - lastScrollY.current;
    if (delta > 4) setHeaderVisible(false);
    else if (delta < -4) setHeaderVisible(true);
    lastScrollY.current = y;
  }, []);

  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
    } else {
      setVisible(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop scrim */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={[
          'fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]',
          'transition-opacity duration-300 ease-out',
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none',
        ].join(' ')}
      />

      {/* Sheet panel */}
      <div
        className={[
          'fixed inset-0 z-[61] flex flex-col bg-white',
          'transition-transform duration-300 ease-out',
          visible ? 'translate-y-0' : 'translate-y-full',
        ].join(' ')}
      >
        <div className="flex-1 overflow-y-auto" onScroll={handleScroll}>
          {place && (
            <>
              <PlaceDetailHero
                place={place}
                lang={lang}
                onViewAboutPlace={() => setShowAboutPlace(true)}
              />

              <div
                className={[
                  'fixed top-0 left-0 right-0 z-[62]',
                  'flex items-center justify-between h-16 px-6 py-3',
                  'bg-[#FE6A34] border-b-4 border-white rounded-b-4xl shadow-md',
                  'transition-transform duration-300 ease-in-out',
                  headerVisible ? 'translate-y-0' : '-translate-y-full',
                ].join(' ')}
              >
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Go back"
                  className="flex h-10 w-10 items-center justify-center rounded-full
                            text-white transition-colors hover:bg-white/20 active:scale-90"
                >
                  <ArrowLeftIcon className="h-6 w-6" />
                </button>

                <h1 className="flex-1 mx-3 text-base font-bold text-white text-center truncate">
                  {place.translation?.name ?? ''}
                </h1>

                <button
                  type="button"
                  onClick={() => setShowBill(true)}
                  aria-label={t(lang, 'viewBill')}
                  className="relative flex h-10 w-10 items-center justify-center rounded-full
                            text-white transition-colors hover:bg-white/20 active:scale-90"
                >
                  <ReceiptPercentIcon className="h-6 w-6" />
                  {billCount > 0 && (
                    <span
                      className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center
                                justify-center rounded-full bg-white text-[10px]
                                font-extrabold text-[#FE6A34]"
                    >
                      {billCount > 9 ? '9+' : billCount}
                    </span>
                  )}
                </button>
              </div>

              <MenuSection
                placeId={place.id}
                lang={lang}
                onAboutDish={(dish) => setSelectedDish(dish)}
              />

              <ComboSection placeId={place.id} lang={lang} />

              <div className="h-8" />
            </>
          )}
        </div>

        {showBill && (
          <VisualBillModal lang={lang} onClose={() => setShowBill(false)} />
        )}

        {showAboutPlace && place && (
          <AboutPlace
            name={place.translation?.name ?? ''}
            district={place.priceRange ?? ''}
            category={
              place.translation?.description?.split(' ').slice(0, 3).join(' ') ?? ''
            }
            rating={0}
            images={
              place.coverImageUrl
                ? [
                    {
                      id: 'hero',
                      url: place.coverImageUrl,
                      alt: place.translation?.name ?? '',
                    },
                  ]
                : []
            }
            descriptionTitle="About this place"
            description={place.translation?.description ?? ''}
            facilities={[]}
            languages={[
              { code: 'en', label: 'English' },
              { code: 'vi', label: 'Tieng Viet' },
            ]}
            selectedLanguage={lang}
            storiesHeading="Related Stories Nearby"
            storiesSeeAllLabel="See All"
            relatedStories={[]}
            onBack={() => setShowAboutPlace(false)}
            onShare={() => {}}
            onFavorite={() => {}}
            onNavigate={() => {}}
            onLanguageChange={() => {}}
            onSeeAllStories={() => {}}
            onStoryPress={() => {}}
          />
        )}

        {selectedDish && (
          <AboutDish
            originalName={selectedDish.originalName}
            imageUrl={selectedDish.imageUrl ?? ''}
            imageAlt={
              selectedDish.translation?.name ?? selectedDish.originalName
            }
            dietaryTags={selectedDish.dietaryTags.map((tag) => ({
              id: tag,
              label: tag,
              variant: tag === 'spicy' ? 'warning' : 'neutral',
            }))}
            translations={[
              {
                languageCode: lang,
                languageLabel: lang.toUpperCase(),
                name:
                  selectedDish.translation?.name ??
                  selectedDish.originalName,
                isAccented: true,
              },
              {
                languageCode: 'vi',
                languageLabel: 'VIETNAMESE',
                name: selectedDish.originalName,
              },
            ]}
            basePrice={selectedDish.basePrice}
            baseCurrencyCode="VND"
            convertedPrice={selectedDish.convertedPrice ?? null}
            convertedCurrencyCode={selectedDish.targetCurrencyCode ?? null}
            convertedCurrencySymbol={
              selectedDish.targetCurrencySymbol ?? null
            }
            descriptionParagraphs={
              selectedDish.translation?.description
                ? [selectedDish.translation.description]
                : []
            }
            metaItems={[]}
            ctaLabel={t(lang, 'smartMenu')}
            onBack={() => setSelectedDish(null)}
            onShare={() => {}}
            onFavorite={() => {}}
            onViewAllDishes={() => {}}
          />
        )}
      </div>
    </>
  );
};

export default PlaceDetailSheet;
