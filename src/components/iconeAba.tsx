import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { cores } from '@/theme/theme';

type NomeIcone = ComponentProps<typeof Ionicons>['name'];

export function iconeAba(nome: NomeIcone) {
  return function IconeAba({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={nome} size={size} color={typeof color === 'string' ? color : cores.textoSecundario} />;
  };
}
