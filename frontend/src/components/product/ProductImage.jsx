import { useEffect, useState } from 'react';
import { resolveProductImage, resolveProductImages } from '../../utils/productImages';

export function ProductImage({ image, src, alt = '', className = '', ...imageProps }) {
  const imageSource = image ?? src;
  const [resolvedUrls, setResolvedUrls] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const [retried, setRetried] = useState(false);
  const resolvedUrl = resolvedUrls[activeIndex] || null;

  useEffect(() => {
    let active = true;
    setResolvedUrls([]);
    setActiveIndex(0);
    setFailed(false);
    setRetried(false);

    resolveProductImages(imageSource)
      .then((urls) => {
        if (active) {
          setResolvedUrls(urls);
          setFailed(urls.length === 0);
        }
      })
      .catch((error) => {
        if (active) {
          console.warn('[Product Images] Image URL resolution failed:', error?.message);
          setFailed(true);
        }
      });

    return () => {
      active = false;
    };
  }, [imageSource]);

  const handleError = async () => {
    if (!retried && resolvedUrl) {
      setRetried(true);
      try {
        const refreshedUrl = await resolveProductImage(resolvedUrl);
        if (refreshedUrl && refreshedUrl !== resolvedUrl) {
          setResolvedUrls((current) =>
            current.map((url, index) => (index === activeIndex ? refreshedUrl : url))
          );
          return;
        }
      } catch (error) {
        console.warn('[Product Images] Image retry failed:', error?.message);
      }
    }

    if (activeIndex + 1 < resolvedUrls.length) {
      setActiveIndex((index) => index + 1);
      setRetried(false);
      return;
    }

    setFailed(true);
  };

  if (!resolvedUrl || failed) {
    return (
      <div
        className={className}
        role="img"
        aria-label={alt ? `${alt} — image unavailable` : 'Product image unavailable'}
      />
    );
  }

  return (
    <img
      {...imageProps}
      src={resolvedUrl}
      alt={alt}
      className={className}
      onError={handleError}
    />
  );
}
