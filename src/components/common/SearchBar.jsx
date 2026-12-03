import React, { useState, useEffect, useRef, useId } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  X,
  ArrowRight,
  MapPin,
  Loader2,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { productService } from '../../services/productService';
import { getProductPrimaryImage, handleProductImageError } from '../../utils/productImage';

const POPULAR_SEARCHES = ['Tomato', 'Onion', 'Rice', 'Wheat', 'Mango', 'Turmeric'];

export default function SearchBar({
  variant = 'navbar',
  placeholder,
  className = '',
  showQuickTags = false,
  onNavigate
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState(() => {
    if (location.pathname === '/marketplace') {
      return new URLSearchParams(location.search).get('search') || '';
    }
    return '';
  });
  const [suggestions, setSuggestions] = useState([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const listboxId = useId();

  const isHero = variant === 'hero';
  const resolvedPlaceholder =
    placeholder ||
    (isHero
      ? t('search.heroPlaceholder', 'Search tomatoes, onions, rice, wheat, or farmer name...')
      : t('search.placeholder', 'Search crops, varieties, or farmers...'));

  // Keep query aligned when navigating to/from Marketplace with URL search params
  useEffect(() => {
    if (location.pathname === '/marketplace') {
      const urlQuery = new URLSearchParams(location.search).get('search') || '';
      setQuery(urlQuery);
    }
  }, [location.pathname, location.search]);

  // Close dropdown on route change
  useEffect(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, [location.pathname, location.search]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch live crop suggestions while typing
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || !isOpen) {
      setSuggestions([]);
      setTotalResults(0);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const results = await productService.getProducts({ search: trimmed });
        if (!cancelled) {
          const list = Array.isArray(results) ? results : [];
          setTotalResults(list.length);
          setSuggestions(list.slice(0, 6));
          setActiveIndex(-1);
        }
      } catch (err) {
        console.error('Failed to fetch crop suggestions:', err);
        if (!cancelled) {
          setSuggestions([]);
          setTotalResults(0);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen]);

  const navigateToMarketplace = (searchText = query) => {
    const trimmed = searchText.trim();
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onNavigate?.();
    if (trimmed) {
      navigate(`/marketplace?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/marketplace');
    }
  };

  const handleSelectCrop = (crop) => {
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    onNavigate?.();
    navigate(`/crops/${crop.id}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelectCrop(suggestions[activeIndex]);
      return;
    }
    navigateToMarketplace(query);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setTotalResults(0);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    }
  };

  const showSuggestionsDropdown = isOpen && query.trim().length > 0;

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center w-full transition-all ${
          isHero
            ? 'bg-white border-2 border-farm-border focus-within:border-primary-700 focus-within:ring-4 focus-within:ring-primary-700/15 rounded-2xl shadow-farm-md'
            : 'bg-farm-bg/90 border border-farm-border focus-within:bg-white focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-700/20 rounded-xl shadow-farm-sm'
        }`}
      >
        <Search
          className={`shrink-0 pointer-events-none ${
            isHero ? 'w-5 h-5 text-primary-700 ml-4' : 'w-4 h-4 text-primary-700 ml-3'
          }`}
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedPlaceholder}
          role="combobox"
          aria-expanded={showSuggestionsDropdown}
          aria-autocomplete="list"
          aria-controls={showSuggestionsDropdown ? listboxId : undefined}
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          className={`w-full min-w-0 bg-transparent text-farm-dark placeholder-farm-muted/80 focus:outline-none ${
            isHero
              ? 'px-3 py-3.5 text-sm sm:text-base font-medium'
              : 'px-2.5 py-2 text-xs sm:text-sm font-medium'
          }`}
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className={`text-gray-400 hover:text-farm-dark transition-colors shrink-0 rounded-full hover:bg-gray-100 ${
              isHero ? 'p-1.5 mr-1' : 'p-1 mr-0.5'
            }`}
            aria-label="Clear search"
          >
            <X className={isHero ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
          </button>
        )}

        <button
          type="submit"
          aria-label={t('search.button', 'Search')}
          className={`shrink-0 bg-primary-800 hover:bg-primary-900 text-white font-bold transition-colors flex items-center justify-center gap-1.5 ${
            isHero
              ? 'mr-1.5 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm'
              : 'mr-1 p-1.5 rounded-lg text-xs'
          }`}
        >
          {isHero ? (
            <>
              <span>{t('search.button', 'Search')}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <ArrowRight className="w-3.5 h-3.5" />
          )}
        </button>
      </form>

      {/* Optional Popular Quick Search Chips (e.g. Hero section) */}
      {showQuickTags && (
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2.5">
          <span className="text-xs font-semibold text-farm-muted inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-primary-700" />
            {t('search.quickTags', 'Popular:')}
          </span>
          {POPULAR_SEARCHES.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setQuery(tag);
                navigateToMarketplace(tag);
              }}
              className="px-2.5 py-1 rounded-full bg-white hover:bg-primary-50 border border-farm-border hover:border-primary-300 text-xs font-semibold text-farm-dark hover:text-primary-800 transition-colors shadow-farm-sm"
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Live Crop Suggestions Dropdown */}
      {showSuggestionsDropdown && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-farm-border shadow-farm-lg overflow-hidden z-50"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-xs sm:text-sm text-farm-muted">
              <Loader2 className="w-4 h-4 animate-spin text-primary-700" />
              <span>{t('search.searching', 'Searching produce...')}</span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-5 text-center space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold text-farm-dark">
                {t('search.noResults', 'No matching produce found')} for &ldquo;{query.trim()}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => navigateToMarketplace(query)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-50 hover:bg-primary-100 text-primary-800 text-xs font-bold transition-colors"
              >
                <span>{t('search.viewAll', 'View all results in Marketplace')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div>
              <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
                {suggestions.map((crop, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={crop.id}
                      id={`${listboxId}-option-${idx}`}
                      role="option"
                      aria-selected={isActive}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectCrop(crop)}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                        isActive ? 'bg-primary-50' : 'hover:bg-farm-bg'
                      }`}
                    >
                      <img
                        src={getProductPrimaryImage(crop)}
                        onError={handleProductImageError}
                        alt={crop.title}
                        className="w-11 h-11 rounded-xl object-cover bg-gray-100 border border-farm-border shrink-0"
                        loading="lazy"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs sm:text-sm font-bold text-farm-dark truncate">
                            {crop.title}
                          </p>
                          {crop.isOrganic && (
                            <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                              <Sparkles className="w-2.5 h-2.5" /> Organic
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-farm-muted truncate mt-0.5">
                          <span className="font-semibold text-primary-800">{crop.cropName}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            {crop.location}
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-xs sm:text-sm font-extrabold text-primary-900">
                          ₹{crop.price}
                        </span>
                        <span className="text-[11px] text-farm-muted">/{crop.unit || 'kg'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Footer Action to View All Results */}
              <button
                type="button"
                onClick={() => navigateToMarketplace(query)}
                className="w-full px-4 py-2.5 bg-primary-50/70 hover:bg-primary-100/80 border-t border-farm-border flex items-center justify-between text-xs font-bold text-primary-800 transition-colors"
              >
                <span>
                  {t('search.viewAll', 'View all results in Marketplace')} ({totalResults})
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
