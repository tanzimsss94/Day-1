import {
  Award,
  CandyOff,
  CigaretteOff,
  Coffee,
  Compass,
  Crown,
  Dice5,
  Flame,
  Gem,
  HeartHandshake,
  Shield,
  Smartphone,
  Sparkles,
  Sprout,
  Star,
  Sunrise,
  Trophy,
  Utensils,
  Wind,
  WineOff,
} from 'lucide-react';

interface IconProps {
  name: string;
  className?: string;
}

export function HabitIcon({ name, className = 'w-5 h-5' }: IconProps) {
  switch (name) {
    case 'cigarette-off':
      return <CigaretteOff className={className} />;
    case 'wind':
      return <Wind className={className} />;
    case 'wine-off':
      return <WineOff className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'candy-off':
      return <CandyOff className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'dice-5':
      return <Dice5 className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'heart':
      return <HeartHandshake className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function TrophyIcon({ name, className = 'w-6 h-6' }: IconProps) {
  switch (name) {
    case 'sunrise':
      return <Sunrise className={className} />;
    case 'sprout':
      return <Sprout className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'gem':
      return <Gem className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'star':
      return <Star className={className} />;
    default:
      return <Trophy className={className} />;
  }
}
