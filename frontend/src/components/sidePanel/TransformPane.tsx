import { Form } from "react-bootstrap"

// should we store these settings somewhere? like user settings somewhere?
// or maybe keep as field of this gallery
export const TransformPane = ({handleKeepRatio} : {handleKeepRatio:() => void}) => {
    return(
        <div className = "p-3">
            <Form.Group className="p-3">
                <Form.Label>Transform Settings</Form.Label>
                <Form.Check type="checkbox" id="keepRatio" label="Keep Aspect Ratio" defaultChecked={false} onChange={() => handleKeepRatio()}/>
            </Form.Group>
        </div>
    )
}