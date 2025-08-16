"use client";

import React, { useRef, useEffect, useState } from 'react';
import type { Building, Coin, BuildingType, PopAnimation } from '@/lib/types';
import { BUILDING_DATA } from '@/lib/constants';

interface GameCanvasProps {
  buildings: Building[];
  coins: Coin[];
  placingBuilding: BuildingType | null;
  onPlaceBuilding: (x: number, y: number) => void;
  onCoinClick: (coinId: number) => void;
  animations: PopAnimation[];
  dispatch: React.Dispatch<any>;
}

const GameCanvas: React.FC<GameCanvasProps> = ({
  buildings,
  coins,
  placingBuilding,
  onPlaceBuilding,
  onCoinClick,
  animations,
  dispatch,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const getCanvasAndContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return { canvas: null, ctx: null };
    const ctx = canvas.getContext('2d');
    return { canvas, ctx };
  };

  useEffect(() => {
    const { canvas } = getCanvasAndContext();
    if (!canvas) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    };

    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      if (placingBuilding) {
        onPlaceBuilding(clickX, clickY);
      } else {
        // Check for coin clicks
        const clickedCoin = [...coins]
          .reverse()
          .find(coin => {
            const distance = Math.sqrt(Math.pow(clickX - coin.x, 2) + Math.pow(clickY - coin.y, 2));
            return distance < 20; // Coin radius
          });
        if (clickedCoin) {
          onCoinClick(clickedCoin.id);
        }
      }
    };
    
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('click', handleClick);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('click', handleClick);
    };
  }, [placingBuilding, onPlaceBuilding, onCoinClick, coins]);

  useEffect(() => {
    let animationFrameId: number;

    const render = (time: number) => {
      const { canvas, ctx } = getCanvasAndContext();
      if (!canvas || !ctx) return;
      
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
          canvas.width = rect.width * dpr;
          canvas.height = rect.height * dpr;
          ctx.scale(dpr, dpr);
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw Grass
      ctx.fillStyle = '#A2D729';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw Roads
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, rect.height * 0.2 - 20, rect.width, 40);
      ctx.fillRect(0, rect.height * 0.8 - 20, rect.width, 40);
      
      // Draw Buildings
      buildings.forEach(building => drawBuilding(ctx, building, time));

      // Draw placing building ghost
      if (placingBuilding) {
        drawBuildingGhost(ctx, placingBuilding, mousePos.x, mousePos.y);
      }
      
      // Draw Coins
      coins.forEach(coin => drawCoin(ctx, coin, time));
      
      // Draw Animations
      animations.forEach(anim => drawPopAnimation(ctx, anim, time));

      animationFrameId = window.requestAnimationFrame(render);
    };

    render(0);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [buildings, coins, placingBuilding, mousePos, animations]);
  
  const drawBuilding = (ctx: CanvasRenderingContext2D, building: Building, time: number) => {
    const data = BUILDING_DATA[building.type];
    const timeSincePlaced = (time - building.placedTime) / 1000;
    
    let scale = 1;
    let opacity = 1;
    
    // Fade-in and bounce animation
    if (timeSincePlaced < 0.5) {
        const t = timeSincePlaced / 0.5; // Normalized time 0-1
        opacity = t;
        scale = 0.8 + 0.3 * Math.sin(t * Math.PI) - 0.1 * Math.sin(t * Math.PI * 2); // bounce effect
    }

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(building.x, building.y);
    ctx.scale(scale, scale);

    ctx.fillStyle = data.color;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.fillRect(-data.width/2, -data.height/2, data.width, data.height);
    ctx.strokeRect(-data.width/2, -data.height/2, data.width, data.height);

    ctx.fillStyle = 'black';
    ctx.font = '12px "Belleza"';
    ctx.textAlign = 'center';
    ctx.fillText(data.name, 0, data.height / 2 + 15);

    ctx.restore();
  };

  const drawBuildingGhost = (ctx: CanvasRenderingContext2D, type: BuildingType, x: number, y: number) => {
    const data = BUILDING_DATA[type];
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = data.color;
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.fillRect(x - data.width / 2, y - data.height / 2, data.width, data.height);
    ctx.strokeRect(x - data.width / 2, y - data.height / 2, data.width, data.height);
    ctx.restore();
  }

  const drawCoin = (ctx: CanvasRenderingContext2D, coin: Coin, time: number) => {
    const pulse = 1 + Math.sin(time * 0.005) * 0.2;
    const radius = 15 * pulse;
    
    ctx.save();
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, radius, 0, 2 * Math.PI, false);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'black';
    ctx.stroke();

    ctx.fillStyle = 'black';
    ctx.font = `${18 * pulse}px "Belleza"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', coin.x, coin.y + 2);

    ctx.restore();
  };
  
  const drawPopAnimation = (ctx: CanvasRenderingContext2D, anim: PopAnimation, time: number) => {
      const duration = 1000; // 1 second
      const timeElapsed = time - anim.startTime;

      if (timeElapsed > duration) {
        dispatch({ type: 'REMOVE_ANIMATION', id: anim.id });
        return;
      }
      
      const progress = timeElapsed / duration;
      const yOffset = -progress * 50;
      const opacity = 1 - progress;

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.font = 'bold 24px "Belleza"';
      ctx.textAlign = 'center';
      
      const newY = anim.y + yOffset;
      ctx.strokeText(anim.text, anim.x, newY);
      ctx.fillText(anim.text, anim.x, newY);
      ctx.restore();
  };

  return <canvas ref={canvasRef} className="w-full h-full cursor-pointer" />;
};

export default GameCanvas;
