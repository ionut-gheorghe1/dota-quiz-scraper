import axios from "axios"

export const getBuffer = async (url: string) => {
    const response = await axios.get(url,  { responseType: 'arraybuffer' })
    return Buffer.from(response.data, "utf-8")
}
