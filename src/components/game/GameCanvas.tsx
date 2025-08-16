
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
        const clickedCoin = [...coins]
          .reverse()
          .find(coin => {
            const distance = Math.sqrt(Math.pow(clickX - coin.x, 2) + Math.pow(clickY - coin.y, 2));
            return distance < 25; // Coin radius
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
      
      ctx.clearRect(0, 0, rect.width, rect.height);
      
      drawBackground(ctx, rect.width, rect.height);
      
      // Sort buildings by y-position for correct z-ordering
      const sortedBuildings = [...buildings].sort((a, b) => a.y - b.y);
      sortedBuildings.forEach(building => drawBuilding(ctx, building, time));

      if (placingBuilding) {
        drawBuildingGhost(ctx, placingBuilding, mousePos.x, mousePos.y);
      }
      
      coins.forEach(coin => drawCoin(ctx, coin, time));
      
      animations.forEach(anim => drawPopAnimation(ctx, anim, time));

      animationFrameId = window.requestAnimationFrame(render);
    };

    render(0);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [buildings, coins, placingBuilding, mousePos, animations]);

  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#5DBB63'; // Grass color
    ctx.fillRect(0, 0, width, height);
    
    ctx.strokeStyle = '#909090'; // Road color
    ctx.lineWidth = 60;
    ctx.lineCap = 'round';
    
    // Draw isometric road grid
    for(let i = -width; i < width * 1.5; i+=150) {
        ctx.beginPath();
        ctx.moveTo(i, -100);
        ctx.lineTo(i + height * 2, height + 100);
        ctx.stroke();
    }
     for(let i = -width; i < width * 1.5; i+=150) {
        ctx.beginPath();
        ctx.moveTo(i + height * 2, -100);
        ctx.lineTo(i, height + 100);
        ctx.stroke();
    }
  };
  
  const drawBuilding = (ctx: CanvasRenderingContext2D, building: Building, time: number) => {
    const data = BUILDING_DATA[building.type];
    const timeSincePlaced = (time - building.placedTime) / 1000;
    
    let scale = 1;
    let opacity = 1;
    
    if (timeSincePlaced < 0.5) {
        const t = timeSincePlaced / 0.5;
        opacity = t;
        scale = 0.8 + 0.3 * Math.sin(t * Math.PI) - 0.1 * Math.sin(t * Math.PI * 2);
    }

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(building.x, building.y);
    ctx.scale(scale, scale);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#222';

    // Draw isometric cube
    const w = data.width / 2;
    const h = data.height;
    const rh = data.roofHeight;

    // Base
    const x = 0, y = 0;

    // Main Body
    ctx.fillStyle = data.color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y - w/2);
    ctx.lineTo(x + w, y - w/2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x - w, y - w/2);
    ctx.lineTo(x - w, y - w/2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if(data.type === 'hospital'){
        // Red Cross
        ctx.fillStyle = '#D9534F';
        ctx.fillRect(x-15, y - h, 30, 10);
        ctx.fillRect(x-5, y - h + 15, 10, -30);
    }

    // Roof
    if (rh > 0) {
      ctx.fillStyle = data.roofColor;
      ctx.beginPath();
      ctx.moveTo(x, y - h - rh);
      ctx.lineTo(x + w, y - w/2 - h);
      ctx.lineTo(x, y - h);
      ctx.lineTo(x-w, y-w/2 - h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

       if(data.type === 'school'){
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px "Belleza"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.save();
        ctx.transform(1, -0.5, 0, 1, 0, -h - rh/2 + 20);
        ctx.fillText("T&P", -w / 2 + 10, w / 4);
        ctx.restore();
      }
    } else {
       // Flat roof for hospital
      ctx.fillStyle = data.roofColor;
      ctx.beginPath();
      ctx.moveTo(x, y - h);
      ctx.lineTo(x + w, y - w/2 - h);
      ctx.lineTo(x, y - w - h);
      ctx.lineTo(x - w, y - w/2 - h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  };

  const drawBuildingGhost = (ctx: CanvasRenderingContext2D, type: BuildingType, x: number, y: number) => {
    const data = BUILDING_DATA[type];
    ctx.save();
    ctx.globalAlpha = 0.5;

    const w = data.width / 2;
    const h = data.height;

    ctx.fillStyle = data.color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y - w/2);
    ctx.lineTo(x + w, y - w/2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x - w, y - w/2);
    ctx.lineTo(x - w, y - w/2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  const drawCoin = (ctx: CanvasRenderingContext2D, coin: Coin, time: number) => {
    const pulse = 1 + Math.sin(time * 0.005) * 0.1;
    const radius = 18 * pulse;
    
    ctx.save();
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, radius, 0, 2 * Math.PI, false);
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#DAA520';
    ctx.stroke();

    ctx.fillStyle = '#DAA520';
    ctx.font = `bold ${18 * pulse}px "Belleza"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', coin.x, coin.y + 1);

    ctx.restore();
  };
  
  const drawPopAnimation = (ctx: CanvasRenderingContext2D, anim: PopAnimation, time: number) => {
      const duration = 1000;
      const timeElapsed = time - anim.startTime;

      if (timeElapsed > duration) {
        dispatch({ type: 'REMOVE_ANIMATION', id: anim.id });
        return;
      }
      
      const progress = timeElapsed / duration;
      const yOffset = -progress * 60;
      const opacity = 1 - Math.sqrt(progress);

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 2;
      ctx.font = 'bold 28px "Belleza"';
      ctx.textAlign = 'center';
      
      const newY = anim.y + yOffset;
      ctx.strokeText(anim.text, anim.x, newY);
      ctx.fillText(anim.text, anim.x, newY);
      ctx.restore();
  };

  return <canvas ref={canvasRef} className="w-full h-full cursor-pointer" />;
};

export default GameCanvas;
