import { Link } from "react-router-dom"

export default function Missing(){
    return (
        <article style={{ padding: "20em" }}>
            <h1>Oops!</h1>
            <p>Page Not Found</p>
            <div className="flexGrow">
                <Link to="/">Visit Our Homepage</Link>
            </div>
        </article>
    )
}