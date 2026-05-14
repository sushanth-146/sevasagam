import React from 'react';
import ProfileAvatar from './ProfileAvatar';

const SIZE = 45;
const STROKE = 3;

const CircularAvatar = ({ uri }) => {
  return <ProfileAvatar uri={uri} size={SIZE} borderWidth={STROKE} />;
};

export default CircularAvatar;
