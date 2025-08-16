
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

const CELL_SIZE = 75;
const ROAD_WIDTH = 60;
const ROAD_COLOR = '#909090';
const ROAD_LINE_COLOR = '#E5E5E5';
const GRASS_COLOR = '#5DBB63';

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
  const [isPlacementValid, setIsPlacementValid] = useState(true);

  const getCanvasAndContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return { canvas: null, ctx: null };
    const ctx = canvas.getContext('2d');
    return { canvas, ctx };
  };

  const isOnRoad = (x: number, y: number) => {
      // Simplified check: roads are on a grid.
      // This logic should match the road drawing logic in drawBackground
      const isoX = (x / (CELL_SIZE * 2)) + (y / CELL_SIZE);
      const isoY = (y / CELL_SIZE) - (x / (CELL_SIZE * 2));
      
      const col = Math.round(isoX);
      const row = Math.round(isoY);
      
      // Roads are at every 2nd cell index (e.g., 0, 2, 4...)
      return col % 2 === 0 || row % 2 === 0;
  };

  useEffect(() => {
    if (placingBuilding) {
      setIsPlacementValid(!isOnRoad(mousePos.x, mousePos.y));
    }
  }, [mousePos, placingBuilding]);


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
        if (!isOnRoad(clickX, clickY)) {
            onPlaceBuilding(clickX, clickY);
        }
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
      sortedBuildings.forEach(building => drawBuilding(ctx, building));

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
  }, [buildings, coins, placingBuilding, mousePos, animations, isPlacementValid]);

  const drawBackground = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = GRASS_COLOR;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = ROAD_COLOR;
    ctx.lineWidth = ROAD_WIDTH;
    ctx.lineCap = 'butt'; // Use butt for sharp corners

    // Draw isometric road grid (every 2nd cell is a road)
    const gridSpacing = CELL_SIZE * 2;
    for (let i = -width; i < width * 1.5; i += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(i - gridSpacing, -100);
        ctx.lineTo(i - gridSpacing + height * 2, height + 100);
        ctx.stroke();
    }
    for (let i = -width; i < width * 1.5; i += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(i - gridSpacing + height * 2, -100);
        ctx.lineTo(i - gridSpacing, height + 100);
        ctx.stroke();
    }
    
    // Draw road lines
    ctx.strokeStyle = ROAD_LINE_COLOR;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 15]);

    for (let i = -width; i < width * 1.5; i += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(i - gridSpacing, -100);
        ctx.lineTo(i - gridSpacing + height * 2, height + 100);
        ctx.stroke();
    }
    for (let i = -width; i < width * 1.5; i += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(i - gridSpacing + height * 2, -100);
        ctx.lineTo(i - gridSpacing, height + 100);
        ctx.stroke();
    }
    
    ctx.setLineDash([]); // Reset line dash
  };
  
    const drawBuilding = (ctx: CanvasRenderingContext2D, building: Building) => {
    const data = BUILDING_DATA[building.type];

    ctx.save();
    ctx.translate(building.x, building.y);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#222';

    // Isometric dimensions
    const w = data.width / 2;
    const h = data.height;
    const rh = data.roofHeight;
    const x = 0, y = 0;
    
    // --- Helper function for drawing iso rectangles ---
    const drawIsoRect = (px: number, py: number, pwidth: number, pheight: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + pwidth, py - pwidth/2);
        ctx.lineTo(px + pwidth, py - pwidth/2 - pheight);
        ctx.lineTo(px, py - pheight);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    };

    const drawIsoRectSide = (px: number, py: number, pwidth: number, pheight: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(px,py);
        ctx.lineTo(px - pwidth, py - pwidth/2);
        ctx.lineTo(px - pwidth, py - pwidth/2 - pheight);
        ctx.lineTo(px, py - pheight);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    };


    // --- Right Wall ---
    ctx.fillStyle = data.color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y - w / 2);
    ctx.lineTo(x + w, y - w / 2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // --- Left Wall ---
    ctx.fillStyle = data.color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - w, y - w / 2);
    ctx.lineTo(x - w, y - w / 2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // --- Building-specific details ---
    if (data.type === 'house') {
        // Door on the left wall
        drawIsoRectSide(x - w*0.3, y - 5, w*0.4, h*0.6, '#6b4f3a');
        // Window on the right wall
        drawIsoRect(x + w*0.2, y - h*0.5, w*0.6, h*0.35, '#aaccff');
    }

    if (data.type === 'hospital') {
        // Red Cross on the front
        ctx.fillStyle = '#D9534F';
        const crossSize = 20;
        ctx.beginPath();
        ctx.moveTo(x - crossSize / 2, y - h * 0.7 - crossSize / 2);
        ctx.lineTo(x + crossSize / 2, y - h * 0.7 + crossSize / 2);
        ctx.lineTo(x + crossSize / 2, y - h * 0.7 - crossSize / 2);
        ctx.lineTo(x - crossSize / 2, y - h * 0.7 + crossSize / 2);
        ctx.closePath();
        
        ctx.fillRect(x - crossSize/2, y - h*0.75, crossSize, 10);
        ctx.fillRect(x-5, y - h*0.75 + crossSize/2, 10, -crossSize);
        
        // Windows
        drawIsoRect(x + w * 0.2, y - h * 0.3, w * 0.2, h * 0.2, '#aaccff');
        drawIsoRect(x + w * 0.6, y - h * 0.3, w * 0.2, h * 0.2, '#aaccff');
        drawIsoRect(x + w * 0.2, y - h * 0.7, w * 0.2, h * 0.2, '#aaccff');
        drawIsoRect(x + w * 0.6, y - h * 0.7, w * 0.2, h * 0.2, '#aaccff');
    }

    if (data.type === 'school') {
        // Double doors
        drawIsoRectSide(x - w*0.1, y, w*0.35, h*0.7, '#6b4f3a');
        drawIsoRectSide(x - w*0.55, y, w*0.35, h*0.7, '#6b4f3a');

        // Sign
        ctx.fillStyle = '#f0e68c';
        ctx.beginPath();
        ctx.moveTo(x + w * 0.1, y - h * 0.85);
        ctx.lineTo(x + w * 0.9, y - h * 0.85 - w*0.4);
        ctx.lineTo(x + w * 0.9, y - h * 0.85 - w*0.4 - h*0.15);
        ctx.lineTo(x + w * 0.1, y - h * 0.85 - h*0.15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'black';
        ctx.font = 'bold 16px "Belleza"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.save();
        ctx.transform(1, -0.5, 0, 1, 0, -h*0.85 - h*0.075);
        ctx.fillText("T&P", w*0.5, 0);
        ctx.restore();
    }

    // --- Roof ---
    if (rh > 0) {
      // Pitched Roof
      ctx.fillStyle = data.roofColor;
      // Right side of roof
      ctx.beginPath();
      ctx.moveTo(x, y - h - rh);
      ctx.lineTo(x + w, y - w/2 - h);
      ctx.lineTo(x, y - h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Left side of roof
      ctx.beginPath();
      ctx.moveTo(x, y - h - rh);
      ctx.lineTo(x - w, y - w/2 - h);
      ctx.lineTo(x, y - h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

       // Chimney
      const chimneyWidth = 10;
      const chimneyHeight = 25;
      const chimneyX = x + w * 0.4;
      const chimneyY = y - h - rh + (w*0.4)/2 + chimneyHeight*0.2;
      drawIsoRectSide(chimneyX, chimneyY, chimneyWidth, chimneyHeight, '#a0522d');
      drawIsoRect(chimneyX, chimneyY, chimneyWidth, chimneyHeight, '#8b4513');

    } else {
       // Flat roof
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
    
    // Green tint for valid placement, red for invalid
    const placementColor = isPlacementValid ? 'rgba(0, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.3)';
    ctx.globalAlpha = 0.7;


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
    
    ctx.fillStyle = placementColor;
    ctx.fill();

    ctx.fillStyle = data.color;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x - w, y - w/2);
    ctx.lineTo(x - w, y - w/2 - h);
    ctx.lineTo(x, y - h);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = placementColor;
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

    
