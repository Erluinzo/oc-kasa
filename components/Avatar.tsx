import Image from "next/image";
import styles from "./Avatar.module.css";

//Figma sizes in px, the same as in Avatar.module.css: 45 in the conversation list, 28 next to
//a message, 81x82 for the host of a property (Figma box that cuts its 82x82 photo)
const SIZES = {
  large: { width: 45, height: 45 },
  small: { width: 28, height: 28 },
  host: { width: 81, height: 82 },
};

type AvatarProps = {
  name: string;
  picture: string | null;
  size: keyof typeof SIZES;
};

/**
 * Photo of a user, or the first letter of the name when there is no photo.
 * Decorative (empty alt / aria-hidden): the name is always written next to it.
 */
export default function Avatar({ name, picture, size }: AvatarProps) {
  const className = `${styles.avatar} ${styles[size]}`;
  if (picture) {
    return <Image src={picture} alt="" {...SIZES[size]} className={className} />;
  }
  return (
    <span className={className} aria-hidden="true">
      {/*[...name]: an emoji is one letter here, charAt would cut it in two*/}
      {([...name][0] ?? "").toUpperCase()}
    </span>
  );
}
