import React from 'react';
import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

/* ──────────────────────────────────────────────
 *  NotFound — 404 Error page with 3D animation
 * ────────────────────────────────────────────── */

const NotFound: React.FC = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6 py-12 bg-transparent select-none animate-fade-in">
      {/* CSS Keyframe Injection for the playful 3D float and shadows */}
      <style>{`
        @keyframes float-box {
          0%, 100% {
            transform: translateY(0px) rotateX(10deg) rotateY(20deg);
          }
          50% {
            transform: translateY(-16px) rotateX(-10deg) rotateY(-20deg);
          }
        }
        @keyframes shadow-scale {
          0%, 100% {
            transform: scale(1);
            opacity: 0.2;
          }
          50% {
            transform: scale(0.85);
            opacity: 0.1;
          }
        }
        .perspective-container {
          perspective: 800px;
        }
        .box-3d {
          transform-style: preserve-3d;
          animation: float-box 4.5s ease-in-out infinite;
        }
        .box-face {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 2px solid rgba(153, 51, 0, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-size: 2.25rem;
          color: white;
          border-radius: 12px;
        }
        .face-front  { transform: translateZ(35px); background: linear-gradient(135deg, #993300, #CC4400); }
        .face-back   { transform: rotateY(180deg) translateZ(35px); background: #662200; }
        .face-right  { transform: rotateY(90deg) translateZ(35px); background: #B45309; }
        .face-left   { transform: rotateY(-90deg) translateZ(35px); background: #B45309; }
        .face-top    { transform: rotateX(90deg) translateZ(35px); background: #CC4400; }
        .face-bottom { transform: rotateX(-90deg) translateZ(35px); background: #662200; }
      `}</style>

      {/* Playful 3D Animated Illustration */}
      <div className="perspective-container relative w-48 h-48 mb-8 flex flex-col items-center justify-center">
        {/* Floating 3D Cube */}
        <div className="box-3d relative w-20 h-20">
          <div className="box-face face-front">4</div>
          <div className="box-face face-back">4</div>
          <div className="box-face face-right">0</div>
          <div className="box-face face-left">0</div>
          <div className="box-face face-top">?</div>
          <div className="box-face face-bottom">!</div>
        </div>

        {/* Dynamic shadow scaling with float */}
        <div
          className="absolute bottom-6 w-24 h-3 bg-black rounded-full filter blur-[4px] pointer-events-none"
          style={{ animation: 'shadow-scale 4.5s ease-in-out infinite' }}
        />
      </div>

      {/* Message and Actions */}
      <div className="max-w-md space-y-4">
        <h1 className="text-4xl font-extrabold text-[#993300] tracking-tight sm:text-5xl">
          Page Not Found
        </h1>
        <p className="text-base text-[rgb(79,60,42)] max-w-sm mx-auto">
          The page you are looking for has floated away into another dimension or doesn't exist.
        </p>
        <div className="pt-4">
          <Link
            to="/user-dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
            style={{
              background: "linear-gradient(135deg, #993300, #CC4400)",
            }}
          >
            <Home className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;