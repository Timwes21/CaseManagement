export default function GenerateReport({days}: {days: string[]}){
    return (
        <form action="" className="generate-note-form">
            <select name="" id="">
                {days.map((day)=>(
                    <option value="">{day}</option>
                ))}
            </select>
        </form>
    )
}