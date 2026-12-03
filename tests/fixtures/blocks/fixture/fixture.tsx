import { Button } from "@robzepdev/trama";
import { Calendar } from "@robzepdev/trama/calendar";
import { label } from "./parts/label";

export function Fixture() {
  return (
    <div>
      <Calendar />
      <Button>{label}</Button>
    </div>
  );
}
