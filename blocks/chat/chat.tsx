"use client";

import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, Bubble, BubbleContent, cn, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, Message, MessageContent, MessageHeader } from "@robzepdev/trama";
import { MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport } from "@robzepdev/trama/message-scroller";

const messages: { id: string; mine: boolean; text: string; file?: { name: string; details: string } }[] = [
  { id: "1", mine: false, text: "Hi Ada, how is the quarterly report going?" },
  { id: "2", mine: true, text: "Almost done. I am checking the revenue figures." },
  { id: "3", mine: false, text: "Great. Do the numbers match the dashboard?" },
  { id: "4", mine: true, text: "They do, apart from two refunds booked in July." },
  { id: "5", mine: false, text: "Can you share the draft before the meeting?" },
  { id: "6", mine: true, text: "Here it is. Comments are welcome.", file: { name: "quarterly-report.pdf", details: "PDF, 1.2 MB" } },
  { id: "7", mine: false, text: "Thanks. Is the forecast for next quarter in it too?" },
  { id: "8", mine: true, text: "Yes, on the last two pages, with the assumptions listed." },
  { id: "9", mine: false, text: "Good. Marketing asked about the campaign costs." },
  { id: "10", mine: true, text: "They are in the appendix, split by month and by channel." },
  { id: "11", mine: false, text: "Perfect. Shall we review it together tomorrow?" },
  { id: "12", mine: true, text: "Sure, ten o'clock works for me." },
  { id: "13", mine: false, text: "Thanks, I will read it this afternoon." },
];

type ChatProps = Omit<React.ComponentProps<"div">, "onSubmit"> & Pick<React.ComponentProps<"form">, "onSubmit">;

/** Chat content: a conversation that scrolls, above a message field. It has no shell: put it inside your page, e.g. `SidebarInset`. It fills a flex column; sending is yours: pass `onSubmit`. */
export function Chat({ className, onSubmit, ...props }: ChatProps) {
  return (
    // basis-0, not the 0% of flex-1: the messages scroll in the space left by the page instead of stretching it.
    <div {...props} className={cn("flex min-h-96 min-w-0 flex-1 basis-0 flex-col gap-4", className)}>
      <h1 className="text-2xl font-heading font-(weight:--font-weight-heading)">Chat</h1>
      <MessageScrollerProvider>
        <MessageScroller className="flex-1">
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-1">
              {messages.map(({ id, mine, text, file }) => (
                <MessageScrollerItem key={id} messageId={id}>
                  <Message align={mine ? "end" : "start"}>
                    <MessageContent>
                      <MessageHeader>{mine ? "You" : "Grace"}</MessageHeader>
                      <Bubble variant={mine ? "default" : "muted"} align={mine ? "end" : "start"}>
                        <BubbleContent>{text}</BubbleContent>
                      </Bubble>
                      {file && (
                        <Attachment>
                          <AttachmentMedia>
                            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 3H6v18h12V7zm0 0v4h4M9 13h6m-6 4h6" />
                            </svg>
                          </AttachmentMedia>
                          <AttachmentContent>
                            <AttachmentTitle>{file.name}</AttachmentTitle>
                            <AttachmentDescription>{file.details}</AttachmentDescription>
                          </AttachmentContent>
                        </Attachment>
                      )}
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
      {/* post: without an onSubmit that prevents it, a get would put the message in the URL. */}
      <form method="post" onSubmit={onSubmit}>
        <InputGroup>
          <InputGroupInput name="message" aria-label="Message" placeholder="Write a message" autoComplete="off" required />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" variant="default">
              Send
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}
