import axios from "axios"
import { BASE_URL } from "./constants";

export const getBuffer = async (url: string) => {
    const response = await axios.get(url,  { responseType: 'arraybuffer' })
    return Buffer.from(response.data, "utf-8")
}

export function getTrueUrl(src: string): string {
  return src.startsWith("http") ? src : `${BASE_URL}${src}`;
}
    