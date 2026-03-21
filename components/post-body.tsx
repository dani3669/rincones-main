import parse from "html-react-parser";
import InstagramEmbed from 'react-instagram-embed';
import styles from './post-body.module.css';


let instagram = (url) => {
  return (<div style={{ display: "flex", width: "100%", justifyContent: "flex-end" }} >
    <div style={{
      position: "absolute", zIndex: 99, cursor: "pointer",
      height: "650px", color: "transparent",
    }}
    >
    </div>

    <div className="sm:w-9/12   sm:content-center xs:mr-6 ">
      <InstagramEmbed
        url={url}
        clientAccessToken='1526275137799151|755dd65da31e117c38636fd324e79639'
        hideCaption={true}
        maxWidth={345}
        containerTagName='div'
        protocol=''
        injectScript
        onLoading={() => { }}
        onSuccess={() => { }}
        onFailure={() => { }} /></div ></div>)
}
const replace = (domNode) => {
  if (domNode.attribs && domNode.attribs.id === "instagram") {
    return instagram(domNode.attribs.url)
  }

}
export default function PostBody({ content }) {


  return (
    <>
  
    <div className="max-w-2xl mx-auto text-justify">
      <div className={styles.content}>
        {parse(content, { replace })} </div>
      <div>
      
      </div>
    </div></>
  )
}
