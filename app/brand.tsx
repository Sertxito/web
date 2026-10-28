import Image from "next/image";

export function Brand() {
  return (
    <span className="brand">
      <Image className="brand-mark" src="/images/sertxito-mark.svg" alt="" width={40} height={55} />
      <span className="brand-name">Sertxito</span>
    </span>
  );
}
