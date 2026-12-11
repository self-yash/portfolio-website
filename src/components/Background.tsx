import React, { useEffect, useState } from 'react';
import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';

const ShaderGradientComponent = ShaderGradient as any;

function getResponsiveDistance(): number {
  if (typeof window === 'undefined' || window.innerHeight <= 0) return 3.61;
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect >= 1.25) return 3.61;
  return Number(Math.min(4.85, 3.61 * Math.pow(1.25 / Math.max(aspect, 0.55), 0.45)).toFixed(2));
}

const Background = React.memo(function Background() {
  const [cDistance, setCDistance] = useState<number>(getResponsiveDistance);

  useEffect(() => {
    const handleResize = () => {
      setCDistance(getResponsiveDistance());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="absolute inset-0 z-0 bg-[#0A49B8]">
      <ShaderGradientCanvas
        pointerEvents="none"
        pixelDensity={1}
        fov={45}
        lazyLoad={false}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      >
        <ShaderGradientComponent
          animate="on"
          axesHelper="off"
          brightness={1.2}
          cAzimuthAngle={180}
          cDistance={cDistance}
          cPolarAngle={90}
          cameraZoom={1}
          color1="#003EBC"
          color2="#3081CF"
          color3="#9BC2E5"
          destination="onCanvas"
          embedMode="off"
          enableTransition={false}
          envPreset="city"
          fov={45}
          frameRate={240}
          gizmoHelper="hide"
          grain="off"
          lightType="3d"
          pixelDensity={1}
          positionX={-1.4}
          positionY={0}
          positionZ={0}
          range="disabled"
          rangeEnd={40}
          rangeStart={0}
          reflection={0.1}
          rotationX={0}
          rotationY={10}
          rotationZ={50}
          shader="defaults"
          type="plane"
          uAmplitude={1}
          uDensity={1.3}
          uFrequency={5.5}
          uSpeed={0.1}
          uStrength={4}
          uTime={0}
          wireframe={false}
        />
      </ShaderGradientCanvas>
    </div>
  );
});

export default Background;

